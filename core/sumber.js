// Ringkasan sumber data untuk halaman Tetapan dan dashboard.
// Semua angka datang daripada IndexedDB, config/ dan latest_system_file.json.
// Tiada nilai contoh atau senarai nama dalam fail ini.

import { formatCap } from './util.js';

const stampSah = nilai => {
  const t = Date.parse(nilai);
  return Number.isFinite(t) ? t : 0;
};

export async function ringkasanSumber({ store, cfg, ent, j }) {
  const kunci = Object.keys(ent || {});
  const senarai = await Promise.all(kunci.map(k => store.all(k)));
  const semua = senarai.flat();

  const stores = kunci.map((k, i) => ({
    key: k,
    label: ent[k]?.label || k,
    count: senarai[i].length,
    importable: ent[k]?.import === true
  }));

  let terbaru = 0;
  for (const r of semua) {
    for (const nilai of [r.dikemasKini, r.updatedAt, r.dicipta, r.tarikh]) {
      const t = stampSah(nilai);
      if (t > terbaru) terbaru = t;
    }
  }

  let tema = 0;
  let instrumen = 0;
  let manifest = null;

  const [temaRes, insRes, manRes] = await Promise.allSettled([
    j('config/themes.json'),
    j('config/instruments/index.json'),
    j('latest_system_file.json')
  ]);

  if (temaRes.status === 'fulfilled') {
    tema = Array.isArray(temaRes.value?.themes) ? temaRes.value.themes.length : 0;
  }
  if (insRes.status === 'fulfilled') {
    instrumen = Array.isArray(insRes.value) ? insRes.value.length : 0;
  }
  if (manRes.status === 'fulfilled' && manRes.value && typeof manRes.value === 'object') {
    manifest = {
      generatedAt: manRes.value.generatedAt || '',
      generatedAtLocal: manRes.value.generatedAtLocal || '',
      files: Number(manRes.value.summary?.files) || 0,
      totalKB: Number(manRes.value.summary?.totalKB) || 0
    };
  }

  return {
    stores,
    jumlahRekod: semua.length,
    terbaru: terbaru ? new Date(terbaru).toISOString() : '',
    terbaruTeks: terbaru ? formatCap(terbaru) : '—',
    config: {
      halaman: Array.isArray(cfg?.pages) ? cfg.pages.length : 0,
      kitaran: Array.isArray(cfg?.cycles) ? cfg.cycles.length : 0,
      tema,
      instrumen
    },
    manifest
  };
}
