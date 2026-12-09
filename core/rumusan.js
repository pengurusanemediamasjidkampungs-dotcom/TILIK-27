// Rumusan dan cadangan daripada data sebenar. Digunakan oleh chatbot dan
// konteks AI. Tiada nama sekolah, kitaran atau nilai contoh di sini.

import { formatTarikh, tarikhDari, labelBeza, bezaHari } from './analisis.js';

const nama = v => String(v || '').trim() || '—';
const pc = n => `${Math.round(Number(n) || 0)}%`;
const senarai = (arr, fn, max = 6) => arr.slice(0, max).map(fn).join('\n');

export function barisJadual(r, a) {
  const d = tarikhDari(r.tarikh);
  return `• ${formatTarikh(d, true)} — ${nama(r.guru)} · ${nama(r.kitaran)}${r.pencerap ? ` · ${r.pencerap}` : ''}${d ? ` (${labelBeza(bezaHari(d, a.hariIni))})` : ''}`;
}

export function ringkasanAnalisis(a, cfg) {
  const next = a.lewat.length
    ? 'Selesaikan cerapan tertunggak dahulu.'
    : a.guru.length === 0
      ? 'Mulakan dengan menambah senarai guru pada halaman Data.'
      : a.cerapan.length === 0
        ? 'Jana jadual cerapan pada halaman Jadual.'
        : a.belum > 0
          ? 'Teruskan cerapan yang belum selesai.'
          : 'Semua cerapan selesai. Laporan boleh dicetak.';
  const dekat = a.akan[0] ? `\nJadual terdekat: ${barisJadual(a.akan[0], a).replace(/^• /, '')}` : '';
  return [
    `Ringkasan ${cfg.app.name} — ${cfg.app.school}`,
    `• Guru: ${a.guru.length} · Pencerap: ${a.pencerap.length}`,
    `• Cerapan selesai: ${a.selesaiBil} daripada ${a.dijangka} (${pc(a.peratusSiap)})`,
    `• Purata skor: ${a.purata}%${a.bandPurata ? ` · ${a.bandPurata}` : ''}`,
    `• Tertunggak: ${a.lewat.length} · Tanpa tarikh: ${a.tanpaTarikh.length}`,
    `• Guru belum ada cerapan selesai: ${a.guruBelum.length}`,
    `Tindakan seterusnya: ${next}${dekat}`
  ].join('\n');
}

// Cadangan bertulis untuk medan "Catatan dan cadangan" dalam laporan.
// Semua kenyataan berpandukan angka dalam analisis; tiada andaian rekaan.
export function cadanganAnalisis(a) {
  const baris = [];
  if (!a.guru.length) {
    baris.push('Belum ada senarai guru. Sila lengkapkan data guru terlebih dahulu sebelum cerapan dijalankan.');
    return baris.join('\n');
  }
  if (!a.cerapan.length) {
    baris.push(`Terdapat ${a.guru.length} guru dan ${a.pencerap.length} pencerap. Jadual cerapan belum dijana; sila jana jadual mengikut kitaran yang ditetapkan.`);
    return baris.join('\n');
  }

  if (a.lewat.length) {
    baris.push(`Terdapat ${a.lewat.length} cerapan tertunggak. Keutamaan diberi kepada ${senarai(a.lewat, r => `${nama(r.guru)} (${nama(r.kitaran)})`, 3).replace(/^• /gm, '')} supaya jadual kembali mengikut rancangan.`);
  }
  if (a.tanpaTarikh.length) {
    baris.push(`${a.tanpaTarikh.length} rekod belum mempunyai tarikh. Sila tetapkan tarikh cerapan bagi memudahkan pemantauan.`);
  }
  if (a.akan.length) {
    baris.push(`${a.akan.length} cerapan akan datang perlu disahkan tarikh dan pencerapnya mengikut jadual.`);
  }
  if (a.guruBelum.length) {
    baris.push(`${a.guruBelum.length} guru belum mempunyai sebarang cerapan selesai. Sila atur lawatan susulan untuk ${senarai(a.guruBelum, g => g.nama, 3).replace(/^• /gm, '')}.`);
  }
  if (a.selesaiBil) {
    baris.push(`Cerapan selesai: ${a.selesaiBil} daripada ${a.dijangka} (${pc(a.peratusSiap)}). Purata skor semasa ${a.purata}%${a.bandPurata ? ` (${a.bandPurata})` : ''}.`);
    const rendah = a.panitia
      .filter(p => p.dijangka > 0 && p.pc < 100)
      .sort((x, y) => x.pc - y.pc || y.guru - x.guru)[0];
    if (rendah) {
      baris.push(`Panitia ${rendah.nama} mencatatkan kemajuan ${rendah.pc}% (${rendah.selesai}/${rendah.dijangka}). Sila beri perhatian kepada penyelesaian cerapan panitia ini.`);
    }
  } else {
    baris.push('Belum ada cerapan selesai untuk dikira. Sila mulakan cerapan mengikut jadual yang telah dijana.');
  }
  if (a.belum === 0) {
    baris.push('Semua cerapan bagi kitaran semasa telah selesai. Laporan boleh disediakan untuk semakan pihak pentadbir.');
  }
  return baris.join('\n');
}

export function ringkasanEntiti(senaraiEntiti) {
  return senaraiEntiti.map(e => `• ${e.label}: ${e.rows.length} rekod`).join('\n');
}
