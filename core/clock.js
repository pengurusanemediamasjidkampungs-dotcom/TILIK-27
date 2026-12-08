// Jam dan tarikh masa nyata untuk bar atas.
// Format masa: 12 jam dengan AM/PM. Format tarikh: hari, bulan, tahun (Bahasa Melayu).
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];

const dua = n => String(n).padStart(2, '0');

export function formatMasa(d) {
  const h = d.getHours();
  return `${h % 12 || 12}:${dua(d.getMinutes())}:${dua(d.getSeconds())} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatTarikh(d) {
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function startClock(root = document) {
  const elMasa = root.getElementById('jam-masa');
  const elTarikh = root.getElementById('jam-tarikh');
  if (!elMasa || !elTarikh) return () => {};

  let timer = 0;
  const lukis = () => {
    const d = new Date();
    const tarikhIso = `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
    elMasa.textContent = formatMasa(d);
    elMasa.dateTime = `${tarikhIso}T${dua(d.getHours())}:${dua(d.getMinutes())}:${dua(d.getSeconds())}`;
    elTarikh.textContent = formatTarikh(d);
    elTarikh.dateTime = tarikhIso;
    clearTimeout(timer);
    timer = setTimeout(lukis, 1000 - d.getMilliseconds());
  };

  // Selepas tab tidur, jam boleh tersasar; lukis semula apabila tab aktif.
  const sync = () => { if (!document.hidden) { clearTimeout(timer); lukis(); } };
  document.addEventListener('visibilitychange', sync);
  lukis();

  return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', sync); };
}
