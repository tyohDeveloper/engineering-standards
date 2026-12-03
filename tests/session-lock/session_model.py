"""Reference model of profiles §2.2.1 session locking (macOS and Linux, flock).

Not production code: it exists so the rule's race cases can be executed.
`identity=False` and `ordered=False` reproduce the rule before release-1.2.0.0
change R13 (no lock-identity check; whole-tree delete), as controls.
"""
import fcntl
import json
import os
import random
import shutil
import struct
import time

LOCK = "lock"


class Rules:
    """lock: "flock" (required), or as controls "posix" (process-scoped lockf) and "ofd" (F_OFD_SETLK), both forbidden."""

    def __init__(self, identity=True, ordered=True, reclaim=2.0, idle=86400.0, lock="flock"):
        self.identity, self.ordered, self.reclaim, self.idle, self.lock = identity, ordered, reclaim, idle, lock


OFD_SETLK = getattr(fcntl, "F_OFD_SETLK", 37)  # Linux value


def unlock(fd, rules):
    if rules.lock == "flock":
        fcntl.flock(fd, fcntl.LOCK_UN)
    elif rules.lock == "ofd":
        fcntl.fcntl(fd, OFD_SETLK, struct.pack("hhqqi4x", fcntl.F_UNLCK, 0, 0, 0, 0))
    else:
        fcntl.lockf(fd, fcntl.LOCK_UN)


def _verified(fd, path):
    """Lock identity: the locked file must still be the file at the path."""
    try:
        here = os.stat(path)
    except FileNotFoundError:
        return False
    mine = os.fstat(fd)
    return (mine.st_dev, mine.st_ino) == (here.st_dev, here.st_ino)


def open_lock(directory, create):
    flags = os.O_RDWR | os.O_CLOEXEC | (os.O_CREAT if create else 0)
    return os.open(os.path.join(directory, LOCK), flags)


def try_lock(fd, directory, rules):
    """Non-blocking lock. Returns 'ok', 'busy' or 'changed' (lock identity failed)."""
    try:
        if rules.lock == "flock":
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        elif rules.lock == "ofd":
            fcntl.fcntl(fd, OFD_SETLK, struct.pack("hhqqi4x", fcntl.F_WRLCK, 0, 0, 0, 0))
        else:
            fcntl.lockf(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except (BlockingIOError, PermissionError):
        return "busy"
    except OSError as error:
        if error.errno in (11, 13):  # EAGAIN, EACCES from fcntl
            return "busy"
        raise
    if rules.identity and not _verified(fd, os.path.join(directory, LOCK)):
        unlock(fd, rules)
        return "changed"
    return "ok"


class Session:
    """A session held by one process: start or resume, write, end."""

    def __init__(self, root, sid, kind, rules):
        self.dir, self.kind, self.rules, self.fd = os.path.join(root, sid), kind, rules, None

    def open(self):
        try:
            os.mkdir(self.dir)
        except FileExistsError:
            pass
        self.fd = open_lock(self.dir, create=True)

    def lock(self, retries=3):
        """Lock after open(); on 'changed', wait briefly, reopen the path and try again."""
        for attempt in range(retries):
            state = try_lock(self.fd, self.dir, self.rules)
            if state != "changed":
                break
            os.close(self.fd)
            self.fd = None
            if attempt == retries - 1:
                break
            time.sleep(random.uniform(0.01, 0.1))
            self.open()
        if state == "changed":
            state = "busy"  # retries exhausted; no descriptor is left open
        elif state == "busy":
            os.close(self.fd)
            self.fd = None
        if state == "ok" and not os.path.exists(os.path.join(self.dir, "meta")):
            self.touch()
        return state

    def start(self):
        self.open()
        return self.lock()

    def resume(self):
        """Resume an existing session: the idle limit is applied before any write."""
        if not os.path.isdir(self.dir):
            return "missing"
        self.open()
        state = self.lock()
        if state != "ok":
            return state
        _, t = meta(self.dir)
        if time.time() - t > self.rules.idle:
            delete_directory(self.dir, self.rules)
            os.close(self.fd)
            self.fd = None
            return "expired"
        return "ok"

    def touch(self):
        with open(os.path.join(self.dir, "meta"), "w") as f:
            json.dump({"kind": self.kind, "t": time.time()}, f)

    def save(self, items):
        """A write: updates data and the last-activity time. Reads do not count as activity."""
        with open(os.path.join(self.dir, "data.json"), "w") as f:
            json.dump(items, f)
        self.touch()

    def lock_is_current(self):
        return _verified(self.fd, os.path.join(self.dir, LOCK))

    def end(self):
        delete_directory(self.dir, self.rules)
        os.close(self.fd)
        self.fd = None


def delete_directory(directory, rules):
    """Caller holds a verified lock. Data first, then the lock file, then the directory."""
    if not rules.ordered:
        shutil.rmtree(directory, ignore_errors=True)
        return
    for name in os.listdir(directory):
        if name != LOCK:
            path = os.path.join(directory, name)
            shutil.rmtree(path) if os.path.isdir(path) else os.remove(path)
    os.remove(os.path.join(directory, LOCK))
    try:
        os.rmdir(directory)
    except OSError:
        pass  # a new session with the same identifier started here: leave it


def read(root, sid):
    path = os.path.join(root, sid, "data.json")
    if not os.path.exists(path):
        return None
    with open(path) as f:
        return json.load(f)


def _dir_id(directory):
    st = os.stat(directory)
    return st.st_dev, st.st_ino


def meta(directory):
    try:
        with open(os.path.join(directory, "meta")) as f:
            m = json.load(f)
        return m["kind"], m["t"]
    except (OSError, ValueError, KeyError):
        return "retained", os.path.getmtime(directory)


def expired(directory, rules):
    kind, t = meta(directory)
    age = time.time() - t
    return age > rules.idle or (kind == "transient" and age > rules.reclaim)


class Cleaner:
    """Cleanup of one other session directory, split into steps for interleaving."""

    def __init__(self, directory, rules):
        self.dir, self.rules, self.fd = directory, rules, None

    def open(self):
        self.created = False
        try:
            self.fd = open_lock(self.dir, create=not self.rules.identity)
        except FileNotFoundError:
            self.fd = None

    def _claim_lockless(self):
        """No lock file: judge the idle limit first, then create the lock file exclusively."""
        try:
            self.dir_id = _dir_id(self.dir)            # identity and reading taken together
            _, t = meta(self.dir)
        except FileNotFoundError:
            return False
        if time.time() - t <= self.rules.idle:
            return False
        try:
            self.fd = os.open(os.path.join(self.dir, LOCK), os.O_RDWR | os.O_CLOEXEC | os.O_CREAT | os.O_EXCL)
        except (FileExistsError, FileNotFoundError):  # created by another process, or the directory went away
            return False
        if _dir_id(self.dir) != self.dir_id:           # created inside a replacement directory
            os.close(self.fd)
            self.fd = None
            return False
        self.created = t   # pre-create reading; the new file just changed the directory time
        return True

    def run(self):
        if self.fd is None and not self._claim_lockless():
            return "skip: starting"
        state = try_lock(self.fd, self.dir, self.rules)
        try:
            if state != "ok":
                return f"skip: {state}"
            if self.created is not False:
                if _dir_id(self.dir) != self.dir_id:   # directory replaced since the reading
                    unlock(self.fd, self.rules)
                    return "skip: replaced"
                # Lockless path: the idle limit alone decides, never the reclaim delay.
                recorded = os.path.exists(os.path.join(self.dir, "meta"))
                t = meta(self.dir)[1] if recorded else self.created
                stale = time.time() - t > self.rules.idle
            else:
                stale = expired(self.dir, self.rules)
            if not stale:
                unlock(self.fd, self.rules)
                return "keep"
            delete_directory(self.dir, self.rules)
            return "deleted"
        finally:
            os.close(self.fd)
            self.fd = None
