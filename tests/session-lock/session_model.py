"""Reference model of profiles §2.2.1 session locking (flock on macOS and Linux, LockFileEx on Windows).

Not production code: it exists so the rule's race cases can be executed.
`identity=False` and `ordered=False` reproduce the rule before release-1.2.0.0
change R13 (no lock-identity check; whole-tree delete), as controls.
"""
import errno
import json
import os
import random
import shutil
import struct
import sys
import time

WINDOWS = sys.platform == "win32"
if WINDOWS:
    import session_win as win
else:
    import fcntl

LOCK = "lock"
NATIVE = "lockfileex" if WINDOWS else "flock"


class Rules:
    """lock: the native lock ("flock" on macOS and Linux, "lockfileex" on Windows; required), or as
    controls "posix" (process-scoped lockf) and "ofd" (F_OFD_SETLK), both forbidden."""

    def __init__(self, identity=True, ordered=True, reclaim=2.0, idle=86400.0, lock=NATIVE, strict_resume=True):
        self.identity, self.ordered, self.reclaim, self.idle, self.lock = identity, ordered, reclaim, idle, lock
        self.strict_resume = strict_resume  # False: the 1.2.1.0 model, which created a lock file on resume (control)


OFD_SETLK = 37 if WINDOWS else getattr(fcntl, "F_OFD_SETLK", 37)  # Linux value


def unlock(fd, rules):
    if rules.lock == "lockfileex":
        win.unlock(fd)
    elif rules.lock == "flock":
        fcntl.flock(fd, fcntl.LOCK_UN)
    elif rules.lock == "ofd":
        fcntl.fcntl(fd, OFD_SETLK, struct.pack("hhqqi4x", fcntl.F_UNLCK, 0, 0, 0, 0))
    else:
        fcntl.lockf(fd, fcntl.LOCK_UN)


def _verified(fd, path):
    """Lock identity: the locked file must still be the file at the path."""
    if WINDOWS:
        return win.path_id(path) == win.fd_id(fd)
    try:
        here = os.stat(path)
    except FileNotFoundError:
        return False
    mine = os.fstat(fd)
    return (mine.st_dev, mine.st_ino) == (here.st_dev, here.st_ino)


GONE = (errno.ENOENT, errno.EINVAL)  # macOS reports EINVAL for O_CREAT in a directory being removed


def open_lock(directory, create):
    if WINDOWS:
        return win.open_lock(os.path.join(directory, LOCK), create)  # Gone is a FileNotFoundError
    flags = os.O_RDWR | os.O_CLOEXEC | (os.O_CREAT if create else 0)
    try:
        return os.open(os.path.join(directory, LOCK), flags)
    except OSError as error:
        if error.errno in GONE:
            raise FileNotFoundError(error.errno, "session directory gone", directory) from error
        raise


def try_lock(fd, directory, rules):
    """Non-blocking lock. Returns 'ok', 'busy' or 'changed' (lock identity failed)."""
    try:
        if rules.lock == "lockfileex":
            if not win.try_lock(fd):
                return "busy"
        elif rules.lock == "flock":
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
        except PermissionError as error:  # Windows: the directory is being deleted
            raise FileNotFoundError(errno.ENOENT, "session directory being deleted", self.dir) from error
        self.fd = open_lock(self.dir, create=True)

    def lock(self, retries=3, initialize=True, reopen=None):
        """Lock after open(); on 'changed', wait briefly, reopen the path and try again."""
        reopen = reopen or self.open
        for attempt in range(retries):
            state = try_lock(self.fd, self.dir, self.rules)
            if state != "changed":
                break
            os.close(self.fd)
            self.fd = None
            if attempt == retries - 1:
                break
            time.sleep(random.uniform(0.01, 0.1))
            reopen()
        if state == "changed":
            state = "busy"  # retries exhausted; no descriptor is left open
        elif state == "busy":
            os.close(self.fd)
            self.fd = None
        if initialize and state == "ok" and not os.path.exists(os.path.join(self.dir, "meta")):
            self.touch()  # start order: kind and first activity only after the verified lock
        return state

    def start(self):
        self.open()
        return self.lock()

    def _after_check(self):
        """Hook for tests: runs after the resume's existence check, before it reads the activity time."""

    def _open_existing(self):
        """A resume opens the existing lock file and never creates the directory or the lock file (§2.2.1 Resume)."""
        self.fd = open_lock(self.dir, create=not self.rules.strict_resume)

    def resume(self):
        """Resume an existing session: the idle limit is applied before any write.

        Returns 'ok', 'busy', 'expired', or 'missing' when the directory or its lock file is gone
        at any point before the lock is verified (ended or reclaimed meanwhile).
        """
        if not os.path.isdir(self.dir):
            return "missing"
        try:
            self._after_check()
            _, before = meta(self.dir)  # read before any file is opened; raises FileNotFoundError if the directory went
            self._open_existing()
            state = self.lock(initialize=False, reopen=self._open_existing)  # taking the lock writes nothing
        except FileNotFoundError:
            if self.fd is not None:
                os.close(self.fd)
                self.fd = None
            return "missing"
        if state != "ok":
            return state
        recorded = os.path.exists(os.path.join(self.dir, "meta"))
        t = meta(self.dir)[1] if recorded else before
        if time.time() - t > self.rules.idle:
            delete_directory(self.dir, self.rules)
            os.close(self.fd)
            self.fd = None
            return "expired"
        if not os.path.exists(os.path.join(self.dir, "meta")):
            self.touch()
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


def delete_directory(directory, rules, before_rmdir=None):
    """Caller holds a verified lock. Data first, then the lock file, then the directory."""
    if not rules.ordered:
        shutil.rmtree(directory, ignore_errors=True)
        return
    for name in os.listdir(directory):
        if name != LOCK:
            path = os.path.join(directory, name)
            shutil.rmtree(path) if os.path.isdir(path) else os.remove(path)
    os.remove(os.path.join(directory, LOCK))
    if before_rmdir:
        before_rmdir()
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


def read_text(path):
    """Unlocked reads: on Windows the file is opened with FILE_SHARE_DELETE (§2.2.1 lock identity)."""
    return win.open_shared_read(path) if WINDOWS else open(path)


def meta(directory):
    try:
        with read_text(os.path.join(directory, "meta")) as f:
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
        self.dir, self.rules, self.fd, self.dfd = directory, rules, None, None

    def open(self):
        self.created = False
        try:
            self.fd = open_lock(self.dir, create=not self.rules.identity)
        except FileNotFoundError:
            self.fd = None

    def _after_reading(self):
        """Hook for tests: runs between the reading and the exclusive create."""

    def _same_directory(self):
        if WINDOWS:
            return win.path_id(self.dir) == win.handle_id(self.dfd)
        try:
            here = os.stat(self.dir)
        except FileNotFoundError:
            return False
        mine = os.fstat(self.dfd)
        return (mine.st_dev, mine.st_ino) == (here.st_dev, here.st_ino)

    def _claim_lockless(self):
        """No lock file: hold the directory open, judge the idle limit, then create the lock file in it."""
        if WINDOWS:
            return self._claim_lockless_windows()
        try:
            self.dfd = os.open(self.dir, os.O_RDONLY | os.O_DIRECTORY | os.O_CLOEXEC)
        except FileNotFoundError:
            return False
        # Holding the directory open keeps its inode from being reused while it is compared.
        try:
            with open(os.open("meta", os.O_RDONLY | os.O_CLOEXEC, dir_fd=self.dfd)) as f:
                t = json.load(f)["t"]
        except (OSError, ValueError, KeyError):
            t = os.fstat(self.dfd).st_mtime
        if time.time() - t <= self.rules.idle:
            self._close_dir()
            return False
        self._after_reading()
        try:
            self.fd = os.open(LOCK, os.O_RDWR | os.O_CLOEXEC | os.O_CREAT | os.O_EXCL, dir_fd=self.dfd)
        except OSError as error:  # created by another process, or the directory went away
            if not (isinstance(error, FileExistsError) or error.errno in GONE):
                raise
            self._close_dir()
            return False
        if not self._same_directory():               # the directory at the path is not the one read
            os.close(self.fd)
            self.fd = None
            self._close_dir()
            return False
        self.created = t   # pre-create reading; the new file just changed the directory time
        return True

    def _claim_lockless_windows(self):
        """As _claim_lockless; the held handle lacks FILE_SHARE_DELETE, so the path keeps naming it."""
        try:
            self.dfd = win.open_directory(self.dir)
        except FileNotFoundError:
            return False
        try:
            with read_text(os.path.join(self.dir, "meta")) as f:
                t = json.load(f)["t"]
        except (OSError, ValueError, KeyError):
            t = os.stat(self.dir).st_mtime
        if time.time() - t <= self.rules.idle:
            self._close_dir()
            return False
        self._after_reading()
        try:
            self.fd = win.open_lock(os.path.join(self.dir, LOCK), create=True, exclusive=True)
        except (FileExistsError, FileNotFoundError):
            self._close_dir()
            return False
        if not self._same_directory():
            os.close(self.fd)
            self.fd = None
            self._close_dir()
            return False
        self.created = t
        return True

    def _close_dir(self):
        if self.dfd is not None:
            win.close_handle(self.dfd) if WINDOWS else os.close(self.dfd)
            self.dfd = None

    def run(self):
        if self.fd is None and not self._claim_lockless():
            return "skip: starting"
        state = try_lock(self.fd, self.dir, self.rules)
        try:
            if state != "ok":
                return f"skip: {state}"
            if self.created is not False:
                if not self._same_directory():       # directory replaced since the reading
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
            # Windows: the held directory handle blocks the directory's own removal, so it is
            # released after the lock file is gone and before the last step.
            delete_directory(self.dir, self.rules, before_rmdir=self._close_dir if WINDOWS else None)
            return "deleted"
        finally:
            os.close(self.fd)
            self.fd = None
            self._close_dir()
