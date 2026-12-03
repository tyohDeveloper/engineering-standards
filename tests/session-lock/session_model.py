"""Reference model of profiles §2.2.1 session locking (macOS and Linux, flock).

Not production code: it exists so the rule's race cases can be executed.
`identity=False` and `ordered=False` reproduce the rule before release-1.2.0.0
change R13 (no lock-identity check; whole-tree delete), as controls.
"""
import fcntl
import json
import os
import shutil
import time

LOCK = "lock"


class Rules:
    def __init__(self, identity=True, ordered=True, reclaim=2.0, idle=86400.0):
        self.identity, self.ordered, self.reclaim, self.idle = identity, ordered, reclaim, idle


def _verified(fd, path):
    """Lock identity: the locked file must still be the file at the path."""
    try:
        here = os.stat(path)
    except FileNotFoundError:
        return False
    mine = os.fstat(fd)
    return (mine.st_dev, mine.st_ino) == (here.st_dev, here.st_ino)


def open_lock(directory, create):
    flags = os.O_RDWR | (os.O_CREAT if create else 0)
    return os.open(os.path.join(directory, LOCK), flags)


def try_lock(fd, directory, rules):
    """Non-blocking lock. Returns 'ok', 'busy' or 'changed' (lock identity failed)."""
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        return "busy"
    if rules.identity and not _verified(fd, os.path.join(directory, LOCK)):
        fcntl.flock(fd, fcntl.LOCK_UN)
        return "changed"
    return "ok"


class Session:
    """A session held by one process: start or resume, write, end."""

    def __init__(self, root, sid, kind, rules):
        self.dir, self.kind, self.rules, self.fd = os.path.join(root, sid), kind, rules, None

    def open(self):
        os.makedirs(self.dir, exist_ok=True)
        self.fd = open_lock(self.dir, create=True)

    def lock(self, retries=3):
        """Lock after open(); on 'changed', reopen the path and try again."""
        for _ in range(retries):
            state = try_lock(self.fd, self.dir, self.rules)
            if state != "changed":
                break
            os.close(self.fd)
            self.open()
        if state == "ok" and not os.path.exists(os.path.join(self.dir, "meta")):
            self.touch()
        return state

    def start(self):
        self.open()
        return self.lock()

    def touch(self):
        with open(os.path.join(self.dir, "meta"), "w") as f:
            json.dump({"kind": self.kind, "t": time.time()}, f)

    def save(self, items):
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
    return json.load(open(path)) if os.path.exists(path) else None


def meta(directory):
    try:
        m = json.load(open(os.path.join(directory, "meta")))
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
        try:
            self.fd = open_lock(self.dir, create=not self.rules.identity)
        except FileNotFoundError:
            self.fd = None

    def run(self):
        if self.fd is None:
            return "skip: starting"
        state = try_lock(self.fd, self.dir, self.rules)
        try:
            if state != "ok":
                return f"skip: {state}"
            if not expired(self.dir, self.rules):
                fcntl.flock(self.fd, fcntl.LOCK_UN)
                return "keep"
            delete_directory(self.dir, self.rules)
            return "deleted"
        finally:
            os.close(self.fd)
