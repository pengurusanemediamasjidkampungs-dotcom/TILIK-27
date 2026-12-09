// Enjin analisis tunggal untuk dashboard, laporan ringkas dan Pembantu TILIK.
// Semua angka dikira daripada rekod sebenar; tiada nilai contoh.

const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const BULAN_PENDEK = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];

export function tarikhDari(nilai) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(nilai || ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function hariIni() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function bezaHari(a, b) {
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function formatTarikh(d, pendek = false) {
  if (!d) return '';
  return pendek
    ? `${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}`
    : `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function labelBeza(n) {
  if (n === 0) return 'Hari ini';
  if (n === 1) return 'Esok';
  if (n === -1) return 'Lewat 1 hari';
  if (n > 1) return `${n} hari lagi`;
  return `Lewat ${Math.abs(n)} hari`;
}

const angka = v => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const kunci = r => `${r.guru}||${r.kitaran}`;

export async function analisisData({ store, cfg, j }) {
  const [guru, pencerap, cerapan] = await Promise.all([
    store.all('guru'),
    store.all('pencerap'),
    store.all('cerapan')
  ]);

  let instrumen = { id: cfg.defaultInstrument || '', name: '', bands: [] };
  try {
    const idx = await j('config/instruments/index.json');
    const senarai = Array.isArray(idx) ? idx : [];
    const def = senarai.find(i => i.id === cfg.defaultInstrument) || senarai[0];
    if (def) {
      const fail = def.file || `config/instruments/${def.id}.json`;
      const I = await j(fail);
      instrumen = {
        id: I.id || def.id || '',
        name: I.name || def.label || '',
        bands: Array.isArray(I.bands) ? I.bands.map(b => ({ ...b, min: angka(b.min) })) : []
      };
    }
  } catch { /* analisis tetap berjalan tanpa fail instrumen */ }

  const kitaran = Array.isArray(cfg.cycles) ? cfg.cycles.slice() : [];
  const namaGuru = new Set(guru.map(g => g.nama));
  const selesaiRekod = cerapan.filter(r => r.status === 'selesai');
  const selesaiSah = selesaiRekod.filter(r => namaGuru.has(r.guru));
  const selesaiSet = new Set(selesaiSah.map(kunci));

  const dijangka = guru.length * kitaran.length;
  let selesaiBil = 0;
  for (const g of guru) {
    for (const k of kitaran) {
      if (selesaiSet.has(`${g.nama}||${k}`)) selesaiBil++;
    }
  }
  const peratusSiap = dijangka ? Math.round(selesaiBil / dijangka * 100) : 0;
  const belum = Math.max(0, dijangka - selesaiBil);

  const skor = selesaiSah.map(r => angka(r.peratus)).filter(n => n != null);
  const purata = skor.length ? Math.round(skor.reduce((a, b) => a + b, 0) / skor.length) : 0;

  let bands = instrumen.bands.slice().sort((a, b) => (b.min ?? -1) - (a.min ?? -1));
  if (!bands.length) {
    const label = [...new Set(selesaiSah.map(r => String(r.band || '').trim()).filter(Boolean))];
    bands = label.map(text => ({ label: text, min: null }));
  }
  const bandKira = bands.map(() => 0);
  for (const r of selesaiSah) {
    let idx = -1;
    const pc = angka(r.peratus);
    if (pc != null && bands.some(b => b.min != null)) {
      idx = bands.findIndex(b => b.min != null && pc >= b.min);
    }
    if (idx < 0 && r.band) idx = bands.findIndex(b => String(b.label) === String(r.band));
    if (idx >= 0) bandKira[idx]++;
  }
  const jumlahBand = bandKira.reduce((a, b) => a + b, 0);
  const bandPurata = bands.find(b => b.min != null && purata >= b.min)?.label || '';

  const pendingMap = new Map();
  for (const r of cerapan) {
    if (r.status === 'selesai') continue;
    if (!namaGuru.has(r.guru)) continue;
    const k = kunci(r);
    if (selesaiSet.has(k)) continue;
    const prev = pendingMap.get(k);
    if (!prev || (!prev.tarikh && r.tarikh)) pendingMap.set(k, r);
  }
  const pending = [...pendingMap.values()];

  const hari = hariIni();
  const lewat = [];
  const akan = [];
  const tanpaTarikh = [];
  for (const r of pending) {
    const d = tarikhDari(r.tarikh);
    if (!d) tanpaTarikh.push(r);
    else if (d < hari) lewat.push(r);
    else akan.push(r);
  }
  const ikutTarikh = (a, b) => String(a.tarikh || '').localeCompare(String(b.tarikh || ''));
  lewat.sort(ikutTarikh);
  akan.sort(ikutTarikh);

  const kitaranStats = kitaran.map(nama => {
    const set = new Set(selesaiSah.filter(r => r.kitaran === nama).map(r => r.guru));
    const selesai = set.size;
    const rekod = selesaiSah.filter(r => r.kitaran === nama);
    const nilai = rekod.map(r => angka(r.peratus)).filter(n => n != null);
    const avg = nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length) : 0;
    return {
      nama,
      dijangka: guru.length,
      selesai,
      belum: Math.max(0, guru.length - selesai),
      pc: guru.length ? Math.round(selesai / guru.length * 100) : 0,
      purata: avg
    };
  });

  const petaPanitia = new Map();
  for (const g of guru) {
    const nama = String(g.panjitia || '').trim() || 'Belum ditetapkan';
    const o = petaPanitia.get(nama) || { nama, guru: 0, dijangka: 0, selesai: 0 };
    o.guru++;
    o.dijangka += kitaran.length;
    for (const k of kitaran) {
      if (selesaiSet.has(`${g.nama}||${k}`)) o.selesai++;
    }
    petaPanitia.set(nama, o);
  }
  const panitia = [...petaPanitia.values()]
    .map(o => ({ ...o, pc: o.dijangka ? Math.round(o.selesai / o.dijangka * 100) : 0 }))
    .sort((a, b) => b.guru - a.guru || a.nama.localeCompare(b.nama, 'ms'));

  const selesaiGuru = new Set(selesaiSah.map(r => r.guru));
  const guruBelum = guru
    .filter(g => !selesaiGuru.has(g.nama))
    .map(g => ({
      ...g,
      baki: kitaran.filter(k => !selesaiSet.has(`${g.nama}||${k}`)).length
    }));

  const terkini = selesaiRekod.slice().sort((a, b) => {
    const ta = String(a.updatedAt || a.tarikh || '');
    const tb = String(b.updatedAt || b.tarikh || '');
    return tb.localeCompare(ta) || String(a.guru || '').localeCompare(String(b.guru || ''), 'ms');
  });

  const liputan = [
    { label: 'Panitia guru', n: guru.filter(g => String(g.panjitia || '').trim()).length, total: guru.length },
    { label: 'Jawatan guru', n: guru.filter(g => String(g.jawatan || '').trim()).length, total: guru.length },
    { label: 'Jawatan pencerap', n: pencerap.filter(p => String(p.jawatan || '').trim()).length, total: pencerap.length }
  ];

  return {
    guru,
    pencerap,
    cerapan,
    selesaiRekod,
    selesaiSah,
    pending,
    lewat,
    akan,
    tanpaTarikh,
    dijangka,
    selesaiBil,
    peratusSiap,
    belum,
    purata,
    bands,
    bandKira,
    jumlahBand,
    bandPurata,
    kitaran: kitaranStats,
    panitia,
    guruBelum,
    terkini,
    liputan,
    instrumen,
    hariIni: hari
  };
}
