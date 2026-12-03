// Executable model of profiles.md §2.2 as written. Tab-scoped store = sessionStorage; origin store = IndexedDB keyed by session id.
const origin = new Map();                      // origin storage: sessionId -> data
const launch = (tab) => {                      // "On launch without a session identifier, the application creates one and deletes all other sessions' data."
  if (!tab.sessionStorage.id) {
    tab.sessionStorage.id = `S${origin.size + 1}`;
    for (const id of [...origin.keys()]) if (id !== tab.sessionStorage.id) origin.delete(id);
    origin.set(tab.sessionStorage.id, []);
  }
  return tab.sessionStorage.id;
};
const A = { sessionStorage: {} }, B = { sessionStorage: {} };
const sA = launch(A); origin.get(sA).push("unsaved chapter edits");      // tab A working, lock held, window open
console.log("after A launch:", JSON.stringify([...origin]));
const sB = launch(B);                                                      // user opens a fresh tab (Ctrl+T / new window): no sessionStorage -> new session
console.log("after fresh tab B launch:", JSON.stringify([...origin]));
console.log("tab A session", sA, "still live in tab A; its data now:", origin.get(sA) ?? "DELETED");
// Variant: duplicated tab (browser copies sessionStorage) -> same id -> read-only per lock rule; no deletion.
const Adup = { sessionStorage: { ...A.sessionStorage } }; launch(Adup);
console.log("duplicate-tab variant keeps:", JSON.stringify([...origin]));
