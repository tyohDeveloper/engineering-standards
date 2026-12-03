"""Race tests for profiles §2.2.1 lock identity and deletion order (change R13).

Run: python3 -m unittest discover -s tests/session-lock -v   (macOS or Linux)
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
from session_model import Cleaner, Rules, Session, read  # noqa: E402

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


STRESS_SECONDS = float(os.environ.get("STRESS_SECONDS", "8"))
WORKER = r'''
import os, sys, time
sys.path.insert(0, sys.argv[1])
from session_model import Rules, Session
root, mode, role, until = sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
rules = Rules() if mode == "current" else Rules(identity=False, ordered=False)
bad = saves = 0
while time.time() < until:
    s = Session(root, "s", "retained", rules)
    try:
        if s.start() != "ok":
            os.close(s.fd); continue
        if role == "end":
            s.end(); continue
        s.save([role]); saves += 1
        if not s.lock_is_current():
            bad += 1
        os.close(s.fd)
    except (FileNotFoundError, OSError):
        if s.fd is not None:
            try: os.close(s.fd)
            except OSError: pass
print(saves, bad)
'''


def stress(mode):
    root = tempfile.mkdtemp()
    until = str(time.time() + STRESS_SECONDS)
    here = os.path.dirname(os.path.abspath(__file__))
    procs = [subprocess.Popen([sys.executable, "-c", WORKER, here, root, mode, role, until],
                              stdout=subprocess.PIPE, text=True)
             for role in ("end", "w1", "w2", "w3")]
    totals = [0, 0]
    for p in procs:
        out, _ = p.communicate()
        saves, bad = map(int, out.split())
        totals[0] += saves
        totals[1] += bad
    return totals


class Stress(unittest.TestCase):
    """One end loop and three save loops on one session identifier, as separate processes."""

    def test_current_rule_no_save_under_a_stale_lock(self):
        saves, bad = stress("current")
        print(f"\ncurrent rule: {saves} saves, {bad} under a stale lock", file=sys.stderr)
        self.assertGreater(saves, 100)
        self.assertEqual(bad, 0)

    def test_control_before_r13_saves_under_stale_locks(self):
        saves, bad = stress("before")
        print(f"\nrule before R13: {saves} saves, {bad} under a stale lock", file=sys.stderr)
        self.assertGreater(bad, 0)


if __name__ == "__main__":
    unittest.main()
