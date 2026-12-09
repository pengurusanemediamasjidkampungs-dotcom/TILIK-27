// Jam dan tarikh masa nyata untuk bar atas dan menu.
// Format masa: 12 jam dengan AM/PM. Format tarikh: hari, bulan, tahun (Bahasa Melayu).
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const BULAN_PENDEK = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];

const dua = n => String(n).padStart(2, '0');

export function formatMasa(d) {
  const h = d.getHours();
  return `${h % 12 || 12}:${dua(d.getMinutes())}:${dua(d.getSeconds())} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatTarikh(d) {
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

// Versi ringkas untuk ruang sempit seperti navbar telefon.
export function formatTarikhPendek(d) {
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}`;
}

export function startClock(root = document) {
  const elMasa = [...root.querySelectorAll('[data-jam-masa]')];
  const elTarikh = [...root.querySelectorAll('[data-jam-tarikh]')];
  if (!elMasa.length && !elTarikh.length) return () => {};

  let timer = 0;
  const lukis = () => {
    const d = new Date();
    const tarikhIso = `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
    const masa = formatMasa(d);
    const tarikh = formatTarikh(d);
    const tarikhPendek = formatTarikhPendek(d);
    elMasa.forEach(el => {
      el.textContent = masa;
      el.dateTime = `${tarikhIso}T${dua(d.getHours())}:${dua(d.getMinutes())}:${dua(d.getSeconds())}`;
    });
    elTarikh.forEach(el => {
      el.textContent = el.hasAttribute('data-jam-pendek') ? tarikhPendek : tarikh;
      el.dateTime = tarikhIso;
    });
    clearTimeout(timer);
    timer = setTimeout(lukis, 1000 - d.getMilliseconds());
  };

  // Selepas tab tidur, jam boleh tersasar; lukis semula apabila tab aktif.
  const sync = () => { if (!document.hidden) { clearTimeout(timer); lukis(); } };
  document.addEventListener('visibilitychange', sync);
  lukis();

  return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', sync); };
}
