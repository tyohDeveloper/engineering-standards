# Browser session tests (profiles §2.2)

A manual regression test of the browser session cleanup rule in [profiles §2.2](../../standards/profiles.md). It runs in a headed Chrome or Chromium and is not part of CI. It is the test that found council question Q-R1: under release 1.1.1.0, a fresh tab deleted the data of a tab the browser had discarded. Release 1.1.2.0 corrected the rule.

`index.html` models §2.2: a `sessionStorage` identifier, data in IndexedDB, a Web Lock writer, and cleanup on launch that takes each other session's lock with `ifAvailable` before deleting (1.2.2.0). The extension in `ext/` drives the cases. It uses `chrome.tabs.discard` and attaches no DevTools, because Chrome treats DevTools-controlled tabs as not discardable.

| Case | Expected |
|---|---|
| `discard`: discard a background tab, open a fresh tab after the delay, return to the tab | Same identifier; data kept |
| `close`: close a tab, open a fresh tab after the idle limit (5 s in the test) | Data reclaimed |
| `reload`: reload a tab idle for 6 s, then open a fresh tab | Data kept |
| `control-1.1.1.0-discard`: the discard case under the superseded 1.1.1.0 rule | Data deleted (the control must show the defect) |
| `wake-during-cleanup`: a discarded tab past its idle limit wakes and writes while a fresh tab's cleanup pauses on its session (`gate`) | Work written after waking survives |
| `control-1.1.2.0-wake`: the same under the superseded snapshot-then-delete cleanup | Data deleted (the control must show the defect) |

Run, with Node 20 or later:

```sh
CHROME=/path/to/chrome node tests/browser-session/run.mjs                 # with a display
CHROME=/path/to/chromium xvfb-run -a node tests/browser-session/run.mjs   # Linux without a display
```

Exit status 0 means every case matched; 1 means a mismatch; 2 means a timeout. Branded Google Chrome may ignore `--load-extension`; use Chromium or Chrome for Testing.
