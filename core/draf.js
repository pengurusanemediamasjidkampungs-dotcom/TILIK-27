// Draf laporan/cadangan yang dijana chatbot, disimpan sementara pada peranti.
// Draf tidak mengubah sebarang rekod cerapan sehingga pengguna menekan Simpan.

const KUNCI = 'tilik.draf.laporan';
const HAD = 12000;

const bersih = v => String(v ?? '').trim().slice(0, HAD);

export function bacaDraf() {
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI) || 'null');
    if (!d || typeof d !== 'object' || !d.teks) return null;
    return {
      teks: bersih(d.teks),
      tajuk: String(d.tajuk || '').slice(0, 160),
      jenis: String(d.jenis || '').slice(0, 60),
      masa: String(d.masa || '')
    };
  } catch {
    return null;
  }
}

export function simpanDraf(teks, { tajuk = '', jenis = 'cadangan' } = {}) {
  const isi = {
    teks: bersih(teks),
    tajuk: String(tajuk || '').slice(0, 160),
    jenis: String(jenis || '').slice(0, 60),
    masa: new Date().toISOString()
  };
  if (!isi.teks) return null;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(isi));
    window.dispatchEvent(new CustomEvent('tilik:draf', { detail: isi }));
    return isi;
  } catch {
    return null;
  }
}

export function padamDraf() {
  try {
    localStorage.removeItem(KUNCI);
    window.dispatchEvent(new CustomEvent('tilik:draf', { detail: null }));
  } catch { /* storan disekat */ }
}
