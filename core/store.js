// Penyimpanan generik IndexedDB. Store baharu dicipta automatik daripada config/entities.json.
const op = (n, v, miss = []) => new Promise((res, rej) => {
  const r = indexedDB.open(n, v);
  r.onupgradeneeded = () => miss.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
export async function openStore(name, stores) {
  let db = await op(name);
  const miss = stores.filter(s => !db.objectStoreNames.contains(s));
  if (miss.length) { const v = db.version + 1; db.close(); db = await op(name, v, miss); }
  const tx = (s, m, f) => new Promise((res, rej) => {
    const t = db.transaction(s, m), q = f(t.objectStore(s));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
  });
  const api = {
    all: s => tx(s, 'readonly', o => o.getAll()),
    put: async (s, v) => { v.id ??= crypto.randomUUID(); await tx(s, 'readwrite', o => o.put(v)); return v; },
    del: (s, id) => tx(s, 'readwrite', o => o.delete(id)),
    dump: async () => Object.fromEntries(await Promise.all(stores.map(async s => [s, await api.all(s)]))),
    load: async d => { for (const s of stores) for (const r of d[s] || []) await api.put(s, r); }
  };
  return api;
}
