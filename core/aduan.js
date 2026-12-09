// Sistem aduan TILIK: rekod, sejarah, eksport dan import.
// Semua rekod disimpan dalam IndexedDB melalui store 'aduan'.
// Fail bugs.report ialah hasil eksport, bukan pangkalan data langsung.

export const JENIS = ['Bug', 'Cadangan', 'Soalan', 'Data', 'Paparan'];
export const STATUS = ['Baru', 'Disemak', 'Sedang dibaiki', 'Selesai', 'Ditutup'];
export const KEUTAMAAN = ['Rendah', 'Sederhana', 'Tinggi', 'Kritikal'];

const bersih = (value, max = 4000) => String(value ?? '').trim().slice(0, max);
const sekarang = () => new Date().toISOString();

function pilih(nilai, senarai, lalai) {
  return senarai.includes(nilai) ? nilai : lalai;
}

function normal(data = {}) {
  return {
    tajuk: bersih(data.tajuk, 120),
    jenis: pilih(data.jenis, JENIS, 'Bug'),
    keutamaan: pilih(data.keutamaan, KEUTAMAAN, 'Sederhana'),
    status: pilih(data.status, STATUS, 'Baru'),
    halaman: bersih(data.halaman, 80),
    butiran: bersih(data.butiran, 4000),
    nama: bersih(data.nama, 80),
    hubungan: bersih(data.hubungan, 120),
    sumber: bersih(data.sumber, 40) || 'halaman',
    tindakBalas: bersih(data.tindakBalas, 4000)
  };
}

export function formatMasa(nilai) {
  const d = new Date(nilai);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ms-MY', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export async function senaraiAduan(store) {
  const rows = await store.all('aduan');
  return rows.slice().sort((a, b) => String(b.dikemasKini || b.dicipta || '').localeCompare(String(a.dikemasKini || a.dicipta || '')));
}

export async function ciptaAduan(store, data) {
  const now = sekarang();
  const isi = normal(data);
  if (!isi.tajuk) throw new Error('Tajuk aduan diperlukan.');
  if (!isi.butiran) throw new Error('Butiran aduan diperlukan.');
  const rec = {
    ...isi,
    dicipta: now,
    dikemasKini: now,
    sejarah: [{
      masa: now,
      oleh: isi.nama || 'Pengguna',
      tindakan: 'Aduan dicipta',
      nota: isi.butiran
    }],
    komen: []
  };
  return store.put('aduan', rec);
}

export async function kemasKiniAduan(store, id, patch = {}, oleh = 'Pengguna', nota = '') {
  const rows = await store.all('aduan');
  const asal = rows.find(r => r.id === id);
  if (!asal) throw new Error('Aduan tidak dijumpai.');
  const now = sekarang();
  const baru = normal({ ...asal, ...patch });
  const tindakan = baru.status !== asal.status
    ? `Status: ${asal.status} → ${baru.status}`
    : 'Aduan dikemas kini';
  const rec = {
    ...asal,
    ...baru,
    dicipta: asal.dicipta || now,
    dikemasKini: now,
    sejarah: [...(asal.sejarah || []), { masa: now, oleh: bersih(oleh, 80) || 'Pengguna', tindakan, nota: bersih(nota, 2000) }],
    komen: Array.isArray(asal.komen) ? asal.komen : []
  };
  return store.put('aduan', rec);
}

export async function tambahKomen(store, id, teks, oleh = 'Pengguna') {
  const rows = await store.all('aduan');
  const asal = rows.find(r => r.id === id);
  if (!asal) throw new Error('Aduan tidak dijumpai.');
  const isi = bersih(teks, 2000);
  if (!isi) throw new Error('Komen tidak boleh kosong.');
  const now = sekarang();
  const rec = {
    ...asal,
    dikemasKini: now,
    komen: [...(Array.isArray(asal.komen) ? asal.komen : []), { masa: now, oleh: bersih(oleh, 80) || 'Pengguna', teks: isi }],
    sejarah: [...(asal.sejarah || []), { masa: now, oleh: bersih(oleh, 80) || 'Pengguna', tindakan: 'Komen ditambah', nota: isi }]
  };
  return store.put('aduan', rec);
}

export function eksportAduan(rows, cfg) {
  return {
    app: cfg?.app?.name || 'TILIK 27',
    versi: 1,
    dieksport: sekarang(),
    jumlah: rows.length,
    aduan: rows
  };
}

export function namaFailAduan(cfg) {
  const d = new Date();
  const dua = n => String(n).padStart(2, '0');
  const slug = String(cfg?.app?.name || 'tilik').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tilik';
  return `${slug}-bugs-${d.getFullYear()}${dua(d.getMonth() + 1)}${dua(d.getDate())}-${dua(d.getHours())}${dua(d.getMinutes())}.report`;
}

export function muatTurunAduan(rows, cfg) {
  const data = eksportAduan(rows, cfg);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFailAduan(cfg);
  document.body.append(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 60000);
  return a.download;
}

export async function importAduan(store, data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.aduan)) {
    throw new Error('Fail bukan bugs.report yang sah.');
  }
  const sedia = await store.all('aduan');
  const peta = new Map(sedia.map(r => [r.id, r]));
  let tambah = 0, kemas = 0, langkau = 0;
  const now = sekarang();

  for (const mentah of data.aduan) {
    if (!mentah || typeof mentah !== 'object' || !mentah.tajuk) { langkau++; continue; }
    const isi = normal(mentah);
    const id = typeof mentah.id === 'string' && mentah.id ? mentah.id : '';
    const asal = id ? peta.get(id) : null;
    const dicipta = mentah.dicipta || now;
    const dikemasKini = mentah.dikemasKini || dicipta;

    if (asal && String(dikemasKini) <= String(asal.dikemasKini || '')) {
      langkau++;
      continue;
    }

    const rec = {
      ...(asal || {}),
      ...isi,
      dicipta: asal?.dicipta || dicipta,
      dikemasKini: now,
      sejarah: [
        ...(asal?.sejarah || []),
        { masa: now, oleh: 'Import', tindakan: asal ? 'Aduan dikemas kini melalui import' : 'Aduan diimport', nota: mentah.dikemasKini ? `Masa asal: ${mentah.dikemasKini}` : '' }
      ],
      komen: Array.isArray(mentah.komen) ? mentah.komen : (asal?.komen || [])
    };
    if (id) rec.id = id;
    await store.put('aduan', rec);
    if (asal) kemas++; else tambah++;
  }

  return { tambah, kemas, langkau, jumlah: data.aduan.length };
}

export function ringkasanAduan(rows) {
  const kira = { jumlah: rows.length, baru: 0, aktif: 0, selesai: 0, kritikal: 0 };
  for (const r of rows) {
    if (r.status === 'Baru') kira.baru++;
    if (r.status === 'Disemak' || r.status === 'Sedang dibaiki') kira.aktif++;
    if (r.status === 'Selesai' || r.status === 'Ditutup') kira.selesai++;
    if (r.keutamaan === 'Kritikal' && r.status !== 'Selesai' && r.status !== 'Ditutup') kira.kritikal++;
  }
  return kira;
}
