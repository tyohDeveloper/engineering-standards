"""Race tests for profiles §2.2.1 lock identity and deletion order (change R13).

Run: python3 -m unittest discover -s tests/session-lock -v   (macOS, Linux or Windows)
Each case runs under the current rule and, as a control, under the rule
before R13; the control must show the failure the case guards against.
"""
import os
import subprocess
import sys
import tempfile
import time
import unittest

sys.path.insert(0, os.path.dirname(__file__))
from session_model import NATIVE, WINDOWS, Cleaner, Rules, Session, read  # noqa: E402

CURRENT = Rules()
BEFORE_R13 = Rules(identity=False, ordered=False)


class Case(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()


class StartAfterEndAndRestart(Case):
    """X opens the lock file; Y ends the session; Z restarts it; X then locks."""

    def run_case(self, rules):
        old = Session(self.root, "s", "retained", rules)
        self.assertEqual(old.start(), "ok")
        old.save(["base"])
        x = Session(self.root, "s", "retained", rules)
        x.open()                                   # X has the old lock file open
        old.end()                                  # Y: end deletes the directory
        z = Session(self.root, "s", "retained", rules)
        self.assertEqual(z.start(), "ok")          # Z: restart, new lock file
        return x.lock(), z

    def test_current_rule_reports_busy(self):
        state, z = self.run_case(CURRENT)
        self.assertEqual(state, "busy")
        self.assertTrue(z.lock_is_current())

    def test_control_before_r13_gives_two_writers(self):
        state, _ = self.run_case(BEFORE_R13)
        self.assertEqual(state, "ok")              # X believes it is the writer too


class CleanupAfterRestart(Case):
    """A cleaner opens an expired session's lock; the session ends and restarts; the cleaner then locks."""

    def run_case(self, rules):
        old = Session(self.root, "s", "transient", rules)
        old.start()
        old.save(["old"])
        with open(os.path.join(self.root, "s", "meta"), "w") as f:
            f.write('{"kind": "transient", "t": 0}')   # long expired
        cleaner = Cleaner(os.path.join(self.root, "s"), rules)
        cleaner.open()
        old.end()
        z = Session(self.root, "s", "transient", rules)
        z.start()
        z.save(["new work"])
        return cleaner.run(), read(self.root, "s"), z

    def test_current_rule_skips_and_keeps_new_session(self):
        result, data, _ = self.run_case(CURRENT)
        self.assertIn(result, ("skip: busy", "skip: changed", "skip: starting"))
        self.assertEqual(data, ["new work"])

    # No control here: under the rule before R13 the cleaner reads the restarted
    # session's fresh activity time and keeps it; the harm is the two-writer case above.


class DeletionLeavesRestartedSession(Case):
    """A same-ID session starts between removal of the lock file and removal of the directory."""

    def test_current_rule_keeps_directory_and_data(self):
        old = Session(self.root, "s", "retained", CURRENT)
        old.start()
        old.save(["old"])
        d = old.dir
        os.remove(os.path.join(d, "data.json"))
        os.remove(os.path.join(d, "meta"))
        os.remove(os.path.join(d, "lock"))         # deletion reached the lock file
        z = Session(self.root, "s", "retained", CURRENT)
        self.assertEqual(z.start(), "ok")
        z.save(["new"])
        try:
            os.rmdir(d)                            # last step of the deletion order
        except OSError:
            pass
        self.assertEqual(read(self.root, "s"), ["new"])
        self.assertTrue(z.lock_is_current())


class TwoWindowsOneProcess(Case):
    """An os-app process with two windows: window B's cleanup meets window A's live, idle transient session."""

    def run_case(self, rules):
        a = Session(self.root, "a", "transient", rules)
        self.assertEqual(a.start(), "ok")
        a.save(["draft"])
        with open(os.path.join(a.dir, "meta"), "w") as f:
            f.write('{"kind": "transient", "t": 0}')   # idle past the reclaim delay
        cleaner = Cleaner(a.dir, rules)                # same process, separate open of the lock file
        cleaner.open()
        return cleaner.run(), read(self.root, "a")

    def test_current_rule_open_file_lock_protects_sibling_window(self):
        result, data = self.run_case(CURRENT)
        self.assertEqual(result, "skip: busy")
        self.assertEqual(data, ["draft"])

    @unittest.skipIf(WINDOWS, "lockf is POSIX; LockFileEx has no process-scoped variant")
    def test_control_process_scoped_lock_deletes_sibling_window(self):
        result, data = self.run_case(Rules(lock="posix"))
        self.assertEqual(result, "deleted")
        self.assertIsNone(data)


HOLDER = r'''
import sys, time
sys.path.insert(0, sys.argv[1])
from session_model import Rules, Session
s = Session(sys.argv[2], "s", "retained", Rules(lock=sys.argv[3]))
print(s.start(), flush=True)
time.sleep(3)
'''


class OneLockTypePerStore(Case):
    """Another process holds the session with the native lock; this one tries to take it."""

    def take_while_held(self, mine):
        here = os.path.dirname(os.path.abspath(__file__))
        holder = subprocess.Popen([sys.executable, "-c", HOLDER, here, self.root, NATIVE],
                                  stdout=subprocess.PIPE, text=True)
        contender = Session(self.root, "s", "retained", Rules(lock=mine))
        try:
            self.assertEqual(holder.stdout.readline().strip(), "ok")
            return contender.start()
        finally:
            if contender.fd is not None:
                os.close(contender.fd)
            holder.kill()
            holder.wait()
            holder.stdout.close()

    def test_current_rule_native_lock_everywhere_reports_busy(self):
        self.assertEqual(self.take_while_held(NATIVE), "busy")

    @unittest.skipUnless(sys.platform.startswith("linux"), "open-file-description locks are Linux-only")
    def test_control_mixed_flock_and_ofd_gives_two_writers(self):
        self.assertEqual(self.take_while_held("ofd"), "ok")


class ResumeAppliesIdleLimitFirst(Case):
    """A retained session resumed after its idle limit is expired, not resumed."""

    def test_expired_session_is_not_resumed(self):
        rules = Rules(idle=60)
        s = Session(self.root, "s", "retained", rules)
        s.start()
        s.save(["old"])
        with open(os.path.join(s.dir, "meta"), "w") as f:
            f.write('{"kind": "retained", "t": %f}' % (time.time() - 120))
        os.close(s.fd)
        r = Session(self.root, "s", "retained", rules)
        self.assertEqual(r.resume(), "expired")
        self.assertIsNone(read(self.root, "s"))

    def test_expired_session_without_metadata_is_not_resumed(self):
        rules = Rules(idle=60)
        d = os.path.join(self.root, "s")
        os.makedirs(d)
        with open(os.path.join(d, "data.json"), "w") as f:
            f.write('["old"]')
        open(os.path.join(d, "lock"), "w").close()            # the crashed session's lock file remains
        os.utime(d, (time.time() - 120, time.time() - 120))   # no meta: the directory time is the activity
        r = Session(self.root, "s", "retained", rules)
        self.assertEqual(r.resume(), "expired")
        self.assertIsNone(read(self.root, "s"))

    def test_live_session_resumes_with_data(self):
        rules = Rules(idle=60)
        s = Session(self.root, "s", "retained", rules)
        s.start()
        s.save(["kept"])
        os.close(s.fd)
        r = Session(self.root, "s", "retained", rules)
        self.assertEqual(r.resume(), "ok")
        self.assertEqual(read(self.root, "s"), ["kept"])
        os.close(r.fd)



class ResumeRaces(Case):
    """A named session is ended or reclaimed while another invocation resumes it (council round 2, S-2)."""

    def idle_session(self, rules, age=0):
        s = Session(self.root, "s", "retained", rules)
        s.start()
        s.save(["old"])
        if age:
            with open(os.path.join(s.dir, "meta"), "w") as f:
                f.write('{"kind": "retained", "t": %f}' % (time.time() - age))
        os.close(s.fd)                                   # the owning invocation has exited
        return s.dir

    def resume_with(self, rules, interleave):
        r = Session(self.root, "s", "retained", rules)
        r._after_check = interleave
        return r, r.resume()

    def test_end_during_resume_reports_missing(self):
        self.idle_session(CURRENT)

        def end():
            e = Session(self.root, "s", "retained", CURRENT)
            e.open()
            self.assertEqual(e.lock(initialize=False), "ok")
            e.end()

        r, state = self.resume_with(CURRENT, end)
        self.assertEqual(state, "missing")
        self.assertIsNone(r.fd)
        self.assertFalse(os.path.exists(os.path.join(self.root, "s")))   # the resume recreated nothing

    def test_cleanup_during_resume_reports_missing(self):
        rules = Rules(idle=60)
        d = self.idle_session(rules, age=120)

        def reclaim():
            c = Cleaner(d, rules)
            c.open()
            self.assertEqual(c.run(), "deleted")

        _, state = self.resume_with(rules, reclaim)
        self.assertEqual(state, "missing")
        self.assertFalse(os.path.exists(d))

    def partly_ended(self, d):
        """End stopped after removing the lock file, before removing the directory."""
        for name in ("data.json", "meta", "lock"):
            os.remove(os.path.join(d, name))

    def test_resume_into_a_directory_being_deleted_reports_missing(self):
        d = self.idle_session(CURRENT)
        _, state = self.resume_with(CURRENT, lambda: self.partly_ended(d))
        self.assertEqual(state, "missing")
        self.assertFalse(os.path.exists(os.path.join(d, "lock")))        # no lock file created
        os.rmdir(d)                                                      # so the end's last step still succeeds

    def test_control_lock_creating_resume_reports_ok_with_no_data(self):
        rules = Rules(strict_resume=False)
        d = self.idle_session(rules)
        r, state = self.resume_with(rules, lambda: self.partly_ended(d))
        self.assertEqual(state, "ok")                                    # the 1.2.1.0 model: resumed, data gone
        self.assertIsNone(read(self.root, "s"))
        os.close(r.fd)


class DirectoryWithoutLockFile(Case):
    """A session that crashed while starting: a directory with no lock file."""

    def make(self, age):
        d = os.path.join(self.root, "half")
        os.makedirs(d)
        os.utime(d, (time.time() - age, time.time() - age))
        return d

    def test_kept_before_idle_limit(self):
        d = self.make(10)
        c = Cleaner(d, Rules(idle=60))
        c.open()
        self.assertEqual(c.run(), "skip: starting")
        self.assertTrue(os.path.isdir(d))
        self.assertFalse(os.path.exists(os.path.join(d, "lock")))   # probe created nothing

    def test_kept_if_activity_recorded_meanwhile(self):
        d = self.make(120)
        c = Cleaner(d, Rules(idle=60))
        c.open()
        self.assertTrue(c._claim_lockless())
        with open(os.path.join(d, "meta"), "w") as f:     # the session finished starting meanwhile
            f.write('{"kind": "retained", "t": %f}' % time.time())
        self.assertEqual(c.run(), "keep")
        self.assertTrue(os.path.isdir(d))

    def test_transient_meta_meanwhile_still_uses_idle_limit(self):
        d = self.make(120)
        c = Cleaner(d, Rules(idle=60, reclaim=0))
        c.open()
        self.assertTrue(c._claim_lockless())
        with open(os.path.join(d, "meta"), "w") as f:     # a transient session finished starting meanwhile
            f.write('{"kind": "transient", "t": %f}' % (time.time() - 5))
        self.assertEqual(c.run(), "keep")                  # reclaim delay never applies on this path
        self.assertTrue(os.path.isdir(d))

    @unittest.skipIf(WINDOWS, "Windows prevents the replacement; see test_held_directory_cannot_be_replaced")
    def test_replaced_directory_is_not_reclaimed(self):
        """The directory is replaced, with an old modification time, between the reading and the create.

        On ext4 a removed directory's inode is usually reused at once, so an identity
        check by path alone passes on the replacement; holding the directory open prevents that.
        """
        for _ in range(50):
            d = self.make(120)
            c = Cleaner(d, Rules(idle=60))
            c.open()

            def replace():
                os.rmdir(d)
                os.makedirs(d)                         # a new session directory, same name
                os.utime(d, (time.time() - 120, time.time() - 120))

            c._after_reading = replace
            self.assertEqual(c.run(), "skip: starting")
            self.assertTrue(os.path.isdir(d))
            self.assertFalse(os.path.exists(os.path.join(d, "lock")))
            self.assertIsNone(c.dfd)
            os.rmdir(d)

    @unittest.skipUnless(WINDOWS, "Windows directory handle without FILE_SHARE_DELETE")
    def test_held_directory_cannot_be_replaced(self):
        """Between the reading and the create, the held directory cannot be removed, so it is not replaced."""
        d = self.make(120)
        c = Cleaner(d, Rules(idle=60))
        c.open()
        refused = []

        def replace():
            try:
                os.rmdir(d)
            except PermissionError:
                refused.append(True)

        c._after_reading = replace
        self.assertEqual(c.run(), "deleted")       # the original, idle directory is reclaimed
        self.assertEqual(refused, [True])
        self.assertFalse(os.path.isdir(d))
        self.assertIsNone(c.dfd)

    def test_reclaimed_after_idle_limit(self):
        d = self.make(120)
        c = Cleaner(d, Rules(idle=60))
        c.open()
        self.assertEqual(c.run(), "deleted")
        self.assertFalse(os.path.isdir(d))


STRESS_SECONDS = float(os.environ.get("STRESS_SECONDS", "8"))
CRASH = r'''
import os, sys
sys.path.insert(0, sys.argv[1])
from session_model import Rules, Session
rules = Rules() if sys.argv[3] == "current" else Rules(identity=False, ordered=False)
s = Session(sys.argv[2], "s", "retained", rules)
try:
    if s.start() == "ok":
        s.save(["crash"])
except FileNotFoundError:
    pass
os._exit(9)
'''
WORKER = r'''
import json, os, subprocess, sys, time
sys.path.insert(0, sys.argv[1])
from test_session_lock import CRASH
from session_model import Cleaner, Rules, Session
root, mode, role, until = sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
rules = Rules() if mode == "current" else Rules(identity=False, ordered=False)
bad = saves = lost = n = 0
d = os.path.join(root, "s")
while time.time() < until:
    if role == "clean":                               # cleanup with no idle allowance: deletes whatever it can lock
        c = Cleaner(d, Rules(identity=rules.identity, ordered=rules.ordered, reclaim=0, idle=0))
        try:
            c.open()
            c.run()
        except FileNotFoundError:
            pass
        continue
    if role == "crash" and os.name == "nt":           # no fork: a child process exits without ending
        subprocess.run([sys.executable, "-c", CRASH, sys.argv[1], root, mode])
        continue
    if role == "crash":                               # a session killed while holding its lock
        pid = os.fork()
        if pid == 0:
            s = Session(root, "s", "retained", rules)
            try:
                if s.start() == "ok":
                    s.save(["crash"])
            except FileNotFoundError:
                pass
            os._exit(9)
        os.waitpid(pid, 0)
        continue
    s = Session(root, "s", "retained", rules)
    acquired = False
    try:
        if s.start() != "ok":
            continue
        acquired = True
        if role == "end":
            s.end(); continue
        n += 1
        mine = [role, n]
        s.save(mine); saves += 1
        if not s.lock_is_current():
            bad += 1
        else:                                         # lost-save oracle: read back under the verified lock
            try:
                with open(os.path.join(d, "data.json")) as f:
                    if json.load(f) != mine:
                        lost += 1
            except (FileNotFoundError, ValueError):   # deleted or torn by another writer
                lost += 1
    except FileNotFoundError:
        if acquired and role != "end":                # a write failed while this process held the lock
            lost += 1
    finally:
        if s.fd is not None:
            os.close(s.fd)
print(saves, bad, lost)
'''


def stress(mode):
    root = tempfile.mkdtemp()
    until = str(time.time() + STRESS_SECONDS)
    here = os.path.dirname(os.path.abspath(__file__))
    procs = [subprocess.Popen([sys.executable, "-c", WORKER, here, root, mode, role, until],
                              stdout=subprocess.PIPE, text=True)
             for role in ("end", "clean", "crash", "w1", "w2", "w3")]
    totals = [0, 0, 0]
    outputs = [p.communicate()[0] for p in procs]
    for p, out in zip(procs, outputs):
        assert p.returncode == 0 and len(out.split()) == 3, f"stress worker failed: {p.args[6]}"
        for i, value in enumerate(map(int, out.split())):
            totals[i] += value
    return totals


class Stress(unittest.TestCase):
    """End, cleanup, crash and three save loops on one session identifier, as separate processes."""

    def test_current_rule_no_save_under_a_stale_lock(self):
        saves, bad, lost = stress("current")
        print(f"\ncurrent rule: {saves} saves, {bad} under a stale lock, {lost} lost", file=sys.stderr)
        self.assertGreater(saves, 100)
        self.assertEqual(bad, 0)
        self.assertEqual(lost, 0)

    @unittest.skipUnless(os.environ.get("STRESS_CONTROL"), "probabilistic; set STRESS_CONTROL=1 (the deterministic control is StartAfterEndAndRestart)")
    def test_control_before_r13_saves_under_stale_locks(self):
        saves, bad, lost = stress("before")
        print(f"\nrule before R13: {saves} saves, {bad} under a stale lock, {lost} lost", file=sys.stderr)
        self.assertGreater(bad + lost, 0)


if __name__ == "__main__":
    unittest.main()
