// Keutamaan paparan pada peranti ini. Ini bukan data sekolah.
// Nilai lalai: butang terapung Pembantu dipaparkan.

const KUNCI = 'tilik.pilihan';
const LALAI = Object.freeze({ fabChat: true });

function normal(raw) {
  return { fabChat: raw?.fabChat !== false };
}

export function bacaPilihan() {
  try {
    return normal(JSON.parse(localStorage.getItem(KUNCI) || '{}'));
  } catch {
    return { ...LALAI };
  }
}

export function simpanPilihan(patch = {}) {
  const next = normal({ ...bacaPilihan(), ...patch });
  try {
    localStorage.setItem(KUNCI, JSON.stringify(next));
  } catch {
    return null;
  }
  try {
    window.dispatchEvent(new CustomEvent('tilik:pilihan', { detail: next }));
  } catch { /* abaikan */ }
  return next;
}
