// Semak config/waktu-solat.json terhadap fail sumber sgr03.
// Guna: node tools/semak-solat.mjs
// Tiada nilai waktu ditaip di sini; semua perbandingan dibuat dengan fail sumber.
import { readFileSync } from 'node:fs';
import { cariSeterusnya } from '../core/waktu-solat.js';

const META = JSON.parse(readFileSync('config/waktu-solat.meta.json', 'utf8'));
const CONFIG = JSON.parse(readFileSync('config/waktu-solat.json', 'utf8'));
const SUMBER = JSON.parse(readFileSync(META.sumber, 'utf8'));

let lulus = 0;
const gagal = [];
const semak = (nama, syarat, butiran = '') => {
  if (syarat) lulus++;
  else gagal.push(`${nama}${butiran ? ` — ${butiran}` : ''}`);
};

const minit = hhmm => {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return NaN;
  const j = Number(m[1]), s = Number(m[2]);
  return j <= 23 && s <= 59 ? j * 60 + s : NaN;
};

semak('Tahun sumber sama dengan config', CONFIG.tahun === SUMBER.tahun, `${CONFIG.tahun} vs ${SUMBER.tahun}`);
semak('Jumlah hari sama', CONFIG.hari.length === SUMBER.jadual.length, `${CONFIG.hari.length} vs ${SUMBER.jadual.length}`);
semak('Lokasi sama', CONFIG.lokasi === SUMBER.daerah);
semak('Senarai waktu sama dengan meta', JSON.stringify(CONFIG.waktu) === JSON.stringify(META.waktu));

let sebelum = '';
let hariBerturut = true;
const semuaTarikh = new Set();

for (let i = 0; i < SUMBER.jadual.length; i++) {
  const asal = SUMBER.jadual[i];
  const salinan = CONFIG.hari[i];
  if (!salinan) { gagal.push(`Hari ${i} tiada dalam config`); break; }

  semak(`Tarikh ${i} sama`, salinan.tarikh === asal.tarikh, `${salinan.tarikh} vs ${asal.tarikh}`);
  semak(`Hari ${i} sama`, salinan.hari === (asal.masihi?.nama_hari || asal.hari));
  semak(`Hijri ${i} sama`, salinan.hijri === (asal.hijriah?.tarikh_penuh || ''));
  semuaTarikh.add(salinan.tarikh);

  if (sebelum) {
    const lalu = new Date(`${sebelum}T00:00:00Z`);
    const kini = new Date(`${salinan.tarikh}T00:00:00Z`);
    if (kini - lalu !== 86400000) hariBerturut = false;
  }
  sebelum = salinan.tarikh;

  const kunciConfig = Object.keys(salinan.waktu);
  semak(`Bilangan waktu ${salinan.tarikh}`, kunciConfig.length === META.waktu.length, `${kunciConfig.length}`);
  let menaik = true;
  let sebelumMinit = -1;
  for (const w of META.waktu) {
    const nilai = salinan.waktu[w.key];
    const asalNilai = asal.waktu?.[w.key]?.['24h'];
    semak(`Waktu ${w.key} ${salinan.tarikh} sama`, nilai === asalNilai, `${nilai} vs ${asalNilai}`);
    const m = minit(nilai);
    semak(`Format ${w.key} ${salinan.tarikh}`, Number.isFinite(m), String(nilai));
    if (Number.isFinite(m)) {
      if (m <= sebelumMinit) menaik = false;
      sebelumMinit = m;
    }
  }
  if (!menaik) gagal.push(`Susunan waktu tidak menaik pada ${salinan.tarikh}`);
}

semak('Tarikh tiada pendua', semuaTarikh.size === CONFIG.hari.length, `${semuaTarikh.size}/${CONFIG.hari.length}`);
semak('Tarikh berturut-turut', hariBerturut);

// Ujian fungsi carian seterusnya menggunakan data sebenar config.
if (CONFIG.hari.length && CONFIG.waktu.length) {
  const hari = CONFIG.hari[Math.floor(CONFIG.hari.length / 2)];
  const senaraiMinit = CONFIG.waktu.map(w => ({ ...w, m: minit(hari.waktu[w.key]) }));
  const pertama = senaraiMinit.reduce((a, b) => (a.m <= b.m ? a : b));
  const terakhir = senaraiMinit.reduce((a, b) => (a.m >= b.m ? a : b));
  const awalHari = new Date(`${hari.tarikh}T00:00:00+08:00`);
  const sebelumSemua = new Date(awalHari.getTime() + (pertama.m - 1) * 60000);
  const selepasSemua = new Date(awalHari.getTime() + (terakhir.m + 1) * 60000);

  const n1 = cariSeterusnya(hari, CONFIG.waktu, sebelumSemua);
  semak('Carian seterusnya sebelum waktu pertama', n1?.key === pertama.key, n1?.key);
  semak('Baki seterusnya tepat 1 minit', n1?.baki === 60000, String(n1?.baki));
  const n2 = cariSeterusnya(hari, CONFIG.waktu, selepasSemua);
  semak('Tiada waktu selepas waktu terakhir', n2 === null);

  for (const w of CONFIG.waktu) {
    const m = minit(hari.waktu[w.key]);
    const tepat = new Date(awalHari.getTime() + m * 60000);
    const n = cariSeterusnya(hari, CONFIG.waktu, tepat);
    semak(`Tepat ${w.label} terus ke waktu berikutnya`, n?.key !== w.key, n?.key);
  }
}

console.log(`Waktu solat: ${lulus} semakan lulus, ${gagal.length} gagal.`);
if (gagal.length) {
  console.error(gagal.slice(0, 20).join('\n'));
  process.exit(1);
}
