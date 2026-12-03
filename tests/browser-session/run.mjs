// Headed Chrome or Chromium run of the profiles §2.2 cases. CHROME=<path to the browser binary>; on Linux without a display, use xvfb-run.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process";
const here = path.dirname(new URL(import.meta.url).pathname);
const expected = { discard: { discarded: true, sameSid: true, data: "work" }, close: { reclaimed: true }, reload: { data: "work" },
  "control-1.1.1.0-discard": { discarded: true, sameSid: true, data: null },
  "wake-during-cleanup": { data: "late" }, "control-1.1.2.0-wake": { data: null } };
let chrome, timer;
const server = http.createServer((q, r) => {
  if (q.url === "/report") {
    let body = ""; q.on("data", (c) => (body += c));
    q.on("end", () => {
      const got = JSON.parse(body); let ok = true;
      for (const [name, want] of Object.entries(expected)) {
        const pass = Object.entries(want).every(([k, v]) => got[name]?.[k] === v); ok &&= pass;
        console.log(`${pass ? "pass" : "FAIL"} ${name} ${JSON.stringify(got[name])}`);
      }
      r.end("ok"); clearTimeout(timer); chrome.kill(); server.close(); process.exitCode = ok ? 0 : 1;
    });
    return;
  }
  r.setHeader("content-type", "text/html"); r.end(fs.readFileSync(path.join(here, "index.html")));
}).listen(8765);
chrome = spawn(process.env.CHROME ?? "google-chrome", [`--user-data-dir=${fs.mkdtempSync("/tmp/session-model-")}`, "--no-first-run",
  "--no-default-browser-check", `--load-extension=${path.join(here, "ext")}`, `--disable-extensions-except=${path.join(here, "ext")}`, "about:blank"],
  { stdio: "ignore" });
timer = setTimeout(() => { console.log("timeout"); chrome.kill(); process.exit(2); }, 180000);
