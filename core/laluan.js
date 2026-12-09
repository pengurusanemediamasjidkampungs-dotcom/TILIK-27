// Laluan halaman sebelumnya dalam sesi pelayar ini.
// Digunakan oleh butang tutup chatbot supaya pengguna kembali ke halaman asal.

const KUNCI = 'tilik.laluan';

export function simpanLaluan(id) {
  try {
    if (id) sessionStorage.setItem(KUNCI, String(id));
  } catch { /* storan sesi disekat */ }
}

export function bacaLaluan(lalai = '') {
  try {
    return sessionStorage.getItem(KUNCI) || lalai;
  } catch {
    return lalai;
  }
}
