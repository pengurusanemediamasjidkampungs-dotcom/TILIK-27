// Penyimpanan generik IndexedDB. Store baharu dicipta automatik daripada config/entities.json.
// Rekod dengan medan dipadamPada ialah rekod "tong kitar semula": all() menyembunyikannya
// daripada semua paparan, manakala semua() dan dump() masih mengekalkannya supaya
// sandaran lengkap dan rekod boleh dipulihkan.
const op = (n, v, miss = []) => new Promise((res, rej) => {
  const r = indexedDB.open(n, v);
  r.onupgradeneeded = () => miss.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
  r.onblocked = () => {
    try { console.warn('TILIK 27: naik taraf pangkalan data menunggu tab lain ditutup. Simpan kerja dan tutup tab TILIK yang lain.'); } catch { /* abaikan */ }
  };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
export async function openStore(name, stores) {
  let db = await op(name);
  const miss = stores.filter(s => !db.objectStoreNames.contains(s));
  if (miss.length) { const v = db.version + 1; db.close(); db = await op(name, v, miss); }
  // Minta storan kekal supaya pelayar tidak membuang IndexedDB apabila kuota peranti ketat.
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* abaikan */ }
  const tx = (s, m, f) => new Promise((res, rej) => {
    const t = db.transaction(s, m), q = f(t.objectStore(s));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
  });
  const api = {
    semua: s => tx(s, 'readonly', o => o.getAll()),
    all: async s => (await api.semua(s)).filter(r => !r?.dipadamPada),
    put: async (s, v, opts = {}) => {
      v.id ??= crypto.randomUUID();
      await tx(s, 'readwrite', o => o.put(v));
      if (s !== 'audit' && !opts?.tanpaLog) {
        try {
          const ringkasan = String(v.nama ?? v.tajuk ?? v.guru ?? v.teks ?? v.id ?? '').slice(0, 80);
          await tx('audit', 'readwrite', o => o.put({ id: crypto.randomUUID(), entiti: s, rekodId: String(v.id), ringkasan, masa: new Date().toISOString() }));
          const log = await tx('audit', 'readonly', o => o.getAll());
          if (Array.isArray(log) && log.length > 500) {
            const lama = log.slice().sort((a, b) => String(a.masa || '').localeCompare(String(b.masa || ''))).slice(0, log.length - 500);
            await tx('audit', 'readwrite', o => { lama.forEach(x => o.delete(x.id)); });
          }
        } catch { /* log sahaja; jangan gagalkan simpanan utama */ }
      }
      return v;
    },
    del: async (s, id) => {
      let rec = null;
      try { rec = await tx(s, 'readonly', o => o.get(id)); } catch { /* abaikan */ }
      const hasil = await tx(s, 'readwrite', o => o.delete(id));
      if (s !== 'audit' && rec) {
        try {
          const ringkasan = String(rec.nama ?? rec.tajuk ?? rec.guru ?? rec.teks ?? rec.id ?? '').slice(0, 70);
          await tx('audit', 'readwrite', o => o.put({ id: crypto.randomUUID(), entiti: s, rekodId: String(id), ringkasan: `${ringkasan} (dipadam)`, masa: new Date().toISOString() }));
        } catch { /* abaikan */ }
      }
      return hasil;
    },
    dump: async () => Object.fromEntries(await Promise.all(stores.map(async s => [s, await api.semua(s)]))),
    load: async d => { for (const s of stores) for (const r of d[s] || []) await api.put(s, r, { tanpaLog: true }); }
  };
  return api;
}
