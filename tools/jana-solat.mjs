// Jana config/waktu-solat.json daripada fail sumber sgr03.
// Guna: node tools/jana-solat.mjs [config/waktu-solat.meta.json] [config/waktu-solat.json]
// Semua nama waktu dan laluan sumber datang daripada config meta; tiada data
// waktu solat ditaip dalam kod ini. Fail sumber tidak diubah.
import { readFileSync, writeFileSync } from 'node:fs';

const META_FAIL = process.argv[2] || 'config/waktu-solat.meta.json';
const OUT = process.argv[3] || 'config/waktu-solat.json';

const meta = JSON.parse(readFileSync(META_FAIL, 'utf8'));
const senarai = Array.isArray(meta.waktu) ? meta.waktu : [];
if (!meta.sumber) throw new Error('Medan "sumber" tiada dalam config meta.');
if (!senarai.length) throw new Error('Senarai waktu kosong dalam config meta.');
if (new Set(senarai.map(w => w.key)).size !== senarai.length) {
  throw new Error('Kunci waktu pendua dalam config meta.');
}
if (senarai.some(w => !w.key || !w.label)) {
  throw new Error('Setiap waktu mesti ada key dan label.');
}

const sumber = JSON.parse(readFileSync(meta.sumber, 'utf8'));
if (!Array.isArray(sumber.jadual) || !sumber.jadual.length) {
  throw new Error('Fail sumber tiada senarai jadual.');
}

const hari = sumber.jadual.map(h => {
  if (!h.tarikh || !h.waktu) throw new Error('Entri tarikh/waktu tidak lengkap.');
  const waktu = {};
  for (const w of senarai) {
    const nilai = h.waktu[w.key]?.['24h'];
    if (!/^\d{2}:\d{2}$/.test(String(nilai || ''))) {
      throw new Error(`Waktu ${w.key} tidak sah pada ${h.tarikh}.`);
    }
    waktu[w.key] = nilai;
  }
  return {
    tarikh: h.tarikh,
    hari: h.masihi?.nama_hari || h.hari || '',
    hijri: h.hijriah?.tarikh_penuh || '',
    waktu
  };
});

const tarikh = hari.map(h => h.tarikh);
if (new Set(tarikh).size !== tarikh.length) throw new Error('Tarikh pendua dalam sumber.');
if (tarikh[0] > tarikh[tarikh.length - 1]) throw new Error('Susunan tarikh tidak menaik.');

const config = {
  tajuk: meta.tajuk || 'Waktu solat',
  lokasi: sumber.daerah || '',
  zon: sumber.zon || '',
  negeri: sumber.negeri || '',
  tahun: sumber.tahun || Number(tarikh[0].slice(0, 4)),
  sumberFail: meta.sumber,
  sumber: sumber.sumber || '',
  sumberPendek: ['Takwim Waktu Solat', sumber.negeri, sumber.tahun].filter(Boolean).join(' '),
  nota: sumber.nota || '',
  waktu: senarai,
  hari
};

writeFileSync(OUT, JSON.stringify(config, null, 2) + '\n');
console.log(`Waktu solat: ${hari.length} hari (${tarikh[0]} hingga ${tarikh[tarikh.length - 1]}) → ${OUT}`);
console.log(`Lokasi: ${config.lokasi} · Zon ${config.zon} · ${config.tahun}`);
console.log(`Waktu: ${senarai.map(w => w.label).join(', ')}`);
