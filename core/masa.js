// Helper masa Malaysia yang dikongsi oleh kad waktu solat, chatbot dan analisis.
// Semua masa solat ialah waktu Malaysia (UTC+8), bukan waktu peranti.

export const TZ = 'Asia/Kuala_Lumpur';
export const dua = n => String(n).padStart(2, '0');

export function tarikhMalaysia(d = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(d);
  const ambil = t => p.find(x => x.type === t)?.value || '';
  return `${ambil('year')}-${ambil('month')}-${ambil('day')}`;
}

export function masaMalaysia(d = new Date()) {
  return d.toLocaleTimeString('ms-MY', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: TZ
  });
}

export function paparMasa(nilai) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(nilai || ''));
  if (!m) return '—';
  return new Date(`2000-01-01T${m[1]}:${m[2]}:00+08:00`).toLocaleTimeString('ms-MY', {
    hour: 'numeric', minute: '2-digit', timeZone: TZ
  });
}

export function labelTarikh(nilai) {
  if (!nilai) return '—';
  return new Date(`${nilai}T00:00:00+08:00`).toLocaleDateString('ms-MY', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ
  });
}

export function labelHari(nilai) {
  if (!nilai) return '—';
  return new Date(`${nilai}T00:00:00+08:00`).toLocaleDateString('ms-MY', {
    weekday: 'long', timeZone: TZ
  });
}

export function bakiTeks(ms) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${dua(Math.floor(t / 3600))}:${dua(Math.floor(t / 60) % 60)}:${dua(t % 60)}`;
}

// Waktu seterusnya dalam satu hari. Fungsi tulen untuk ujian.
export function cariSeterusnya(hari, senarai, sekarang = new Date()) {
  if (!hari?.waktu) return null;
  for (const w of senarai) {
    const hhmm = hari.waktu[w.key];
    if (!hhmm) continue;
    const masa = new Date(`${hari.tarikh}T${hhmm}:00+08:00`);
    if (masa > sekarang) return { ...w, nilai: hhmm, masa, baki: masa - sekarang };
  }
  return null;
}

export function tambahHari(tarikh, hari) {
  const [tahun, bulan, hariKe] = String(tarikh).split('-').map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hariKe + hari));
  return `${d.getUTCFullYear()}-${dua(d.getUTCMonth() + 1)}-${dua(d.getUTCDate())}`;
}
