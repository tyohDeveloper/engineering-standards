// Drives the cases without DevTools attached: Chrome treats DevTools-controlled tabs as not discardable.
const BASE = "http://localhost:8765/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (tabId, f) => chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", func: f }).then((r) => r[0].result);
const ready = async (id) => { for (let i = 0; i < 60; i++) { try { if (await run(id, () => window.state?.ready)) return; } catch {} await sleep(200); } };
const page = async (q) => { const t = await chrome.tabs.create({ url: BASE + q, active: true }); await ready(t.id); return t; };
const outText = (id) => run(id, () => document.getElementById("out").textContent);
async function discard(q) {      // discard a background tab, open a fresh tab after the delay, return to it
  const A = await page(q); const sid = await run(A.id, () => window.state.sid); await run(A.id, () => window.save("work"));
  await chrome.tabs.create({ url: "about:blank", active: true }); await sleep(500);
  const d = await chrome.tabs.discard(A.id); await sleep(7000);
  await page(q); await chrome.tabs.update(d.id, { active: true }); await sleep(1500); await ready(d.id);
  return { discarded: d.discarded, sameSid: (await run(d.id, () => window.state.sid)) === sid, data: await run(d.id, () => window.mine()) };
}
async function close(q) {        // close a tab, open a fresh tab after the idle limit
  const A = await page(q); const sid = await run(A.id, () => window.state.sid); await run(A.id, () => window.save("work"));
  await chrome.tabs.remove(A.id); await sleep(7000);
  const B = await page(q); await sleep(300); return { reclaimed: (await outText(B.id)).includes("deleted " + sid) };
}
async function reload(q) {       // reload a tab idle past the reclaim delay, then open a fresh tab
  const A = await page(q); await run(A.id, () => window.save("work")); await sleep(6000);
  await chrome.tabs.reload(A.id); await ready(A.id); await page(q); await sleep(300);
  return { data: await run(A.id, () => window.mine()) };
}
async function wake(q) {         // discard a tab past its idle limit; a fresh tab's cleanup pauses on it; the tab wakes and writes
  const A = await page(q); await run(A.id, () => window.save("work"));
  await chrome.tabs.create({ url: "about:blank", active: true }); await sleep(500);
  const d = await chrome.tabs.discard(A.id); await sleep(3000);            // idle limit (2 s) passed; lock free
  const B = await chrome.tabs.create({ url: BASE + q + "&gate=6000", active: true }); await sleep(1500); // cleanup inside the gate
  await chrome.tabs.update(d.id, { active: true }); await ready(d.id);
  await run(d.id, () => window.save("late"));                               // work written after waking
  await ready(B.id); await sleep(300);
  return { data: await run(d.id, () => window.mine()) };
}
(async () => {
  const out = {};
  const cases = [["discard", discard, "?rule=1.2.2.0"], ["close", close, "?rule=1.2.2.0&idle=5000"],
    ["reload", reload, "?rule=1.2.2.0&idle=5000"], ["control-1.1.1.0-discard", discard, "?rule=1.1.1.0&reclaim=5000"],
    ["wake-during-cleanup", wake, "?rule=1.2.2.0&idle=2000"], ["control-1.1.2.0-wake", wake, "?rule=1.1.2.0&idle=2000"]];
  for (const [name, f, q] of cases) { try { out[name] = await f(q); } catch (e) { out[name] = { error: String(e) }; } }
  await fetch(BASE + "report", { method: "POST", body: JSON.stringify(out) });
})();
