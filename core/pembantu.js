// Pembantu data TILIK: jawapan tempatan tanpa API, berdasarkan rekod sebenar.
// Jika mod AI diaktifkan, core/ai.js akan menerima konteks ringkas daripada sini.

import { analisisData, formatTarikh, tarikhDari, labelBeza, bezaHari } from './analisis.js';

const senarai = (arr, fn, max = 6) => arr.slice(0, max).map(fn).join('\n');
const nama = v => String(v || '').trim() || '—';
const pc = n => `${Math.round(Number(n) || 0)}%`;

function barisJadual(r, a) {
  const d = tarikhDari(r.tarikh);
  return `• ${formatTarikh(d, true)} — ${nama(r.guru)} · ${nama(r.kitaran)}${r.pencerap ? ` · ${r.pencerap}` : ''}${d ? ` (${labelBeza(bezaHari(d, a.hariIni))})` : ''}`;
}

export async function konteksData(ctx) {
  const a = await analisisData(ctx);
  const baris = [
    `Sekolah: ${ctx.cfg.app.school}`,
    `Sesi: ${ctx.cfg.app.year}`,
    `Kitaran: ${(ctx.cfg.cycles || []).join(', ') || '—'}`,
    `Instrumen: ${a.instrumen.name || ctx.cfg.defaultInstrument || '—'}`,
    `Guru: ${a.guru.length}`,
    `Pencerap: ${a.pencerap.length}`,
    `Cerapan dijangka: ${a.dijangka}`,
    `Cerapan selesai: ${a.selesaiBil} (${pc(a.peratusSiap)})`,
    `Belum selesai: ${a.belum}`,
    `Purata skor: ${a.purata}%${a.bandPurata ? ` (${a.bandPurata})` : ''}`,
    `Tertunggak: ${a.lewat.length}`,
    `Akan datang: ${a.akan.length}`,
    `Tanpa tarikh: ${a.tanpaTarikh.length}`,
    `Guru belum ada cerapan selesai: ${a.guruBelum.length}`
  ];
  if (a.kitaran.length) {
    baris.push('Kemajuan kitaran: ' + a.kitaran.map(k => `${k.nama} ${k.selesai}/${k.dijangka} (${k.pc}%)`).join('; '));
  }
  if (a.bands.length) {
    baris.push('Taburan band: ' + a.bands.map((b, i) => `${b.label} ${a.bandKira[i]}`).join('; '));
  }
  if (a.lewat.length) {
    baris.push('Tertunggak: ' + senarai(a.lewat, r => `${r.guru} (${r.kitaran}, ${r.tarikh})`, 10));
  }
  if (a.akan.length) {
    baris.push('Akan datang: ' + senarai(a.akan, r => `${r.tarikh} ${r.guru} (${r.kitaran})`, 10));
  }
  if (a.guruBelum.length) {
    baris.push('Guru belum dicerap: ' + senarai(a.guruBelum, g => g.nama, 12));
  }
  return baris.join('\n');
}

function ringkasan(a, cfg) {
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

function jawapanGuru(g, a, cfg) {
  const rekod = a.cerapan.filter(r => r.guru === g.nama);
  const selesai = rekod.filter(r => r.status === 'selesai');
  const baki = a.pending.filter(r => r.guru === g.nama);
  const skor = selesai.map(r => Number(r.peratus)).filter(n => Number.isFinite(n));
  const purata = skor.length ? Math.round(skor.reduce((x, y) => x + y, 0) / skor.length) : 0;
  const baris = [
    `Guru: ${g.nama}`,
    `Panitia: ${nama(g.panjitia)} · Jawatan: ${nama(g.jawatan)}`,
    `Cerapan selesai: ${selesai.length} daripada ${(cfg.cycles || []).length} kitaran${skor.length ? ` · Purata ${purata}%` : ''}`
  ];
  if (selesai.length) {
    baris.push('Selesai: ' + selesai.map(r => `${r.kitaran}${r.peratus != null ? ` (${r.peratus}%)` : ''}`).join(', '));
  }
  if (baki.length) {
    baris.push('Belum selesai: ' + baki.map(r => `${r.kitaran}${r.tarikh ? ` (${r.tarikh})` : ' (tiada tarikh)'}`).join(', '));
  }
  if (!rekod.length) baris.push('Belum ada rekod jadual untuk guru ini.');
  return baris.join('\n');
}

function jawapanTertunggak(a) {
  if (!a.lewat.length) {
    return `Tiada cerapan tertunggak setakat hari ini.\nAkan datang: ${a.akan.length} · Tanpa tarikh: ${a.tanpaTarikh.length}`;
  }
  return [
    `Cerapan tertunggak: ${a.lewat.length}`,
    senarai(a.lewat, r => {
      const d = tarikhDari(r.tarikh);
      return `• ${nama(r.guru)} · ${nama(r.kitaran)} — ${d ? labelBeza(bezaHari(d, a.hariIni)) : r.tarikh}`;
    }, 10),
    a.lewat.length > 10 ? `…dan ${a.lewat.length - 10} lagi.` : '',
    'Buka halaman Jadual untuk mengemas kini tarikh atau selesaikan cerapan.'
  ].filter(Boolean).join('\n');
}

function jawapanBelum(a) {
  if (!a.guruBelum.length) return 'Semua guru sudah mempunyai sekurang-kurangnya satu cerapan selesai.';
  return [
    `Guru belum ada sebarang cerapan selesai: ${a.guruBelum.length}`,
    senarai(a.guruBelum, g => `• ${nama(g.nama)}${g.panjitia ? ` · ${g.panjitia}` : ''} — ${g.baki} kitaran berbaki`, 10),
    a.guruBelum.length > 10 ? `…dan ${a.guruBelum.length - 10} lagi.` : '',
    'Buka halaman Jadual atau Cerapan untuk meneruskan.'
  ].filter(Boolean).join('\n');
}

function jawapanJadual(a) {
  if (!a.akan.length && !a.tanpaTarikh.length) return 'Tiada jadual cerapan yang belum selesai.';
  const baris = [`Jadual akan datang: ${a.akan.length}`];
  if (a.akan.length) baris.push(senarai(a.akan, r => barisJadual(r, a), 8));
  if (a.tanpaTarikh.length) {
    baris.push(`Tanpa tarikh: ${a.tanpaTarikh.length} rekod.`);
    baris.push(senarai(a.tanpaTarikh, r => `• ${nama(r.guru)} · ${nama(r.kitaran)}`, 5));
  }
  return baris.join('\n');
}

function jawapanPurata(a) {
  if (!a.selesaiBil) return 'Belum ada cerapan selesai untuk dikira.';
  const baris = [
    `Purata skor keseluruhan: ${a.purata}%${a.bandPurata ? ` (${a.bandPurata})` : ''}`,
    `Cerapan selesai: ${a.selesaiBil} daripada ${a.dijangka} (${pc(a.peratusSiap)})`
  ];
  if (a.bands.length) {
    baris.push('Taburan band:');
    a.bands.forEach((b, i) => baris.push(`• ${b.label}: ${a.bandKira[i]} (${a.jumlahBand ? pc(a.bandKira[i] / a.jumlahBand * 100) : '0%'})`));
  }
  if (a.kitaran.length) {
    baris.push('Purata mengikut kitaran: ' + a.kitaran.map(k => `${k.nama} ${k.purata}%`).join(' · '));
  }
  return baris.join('\n');
}

function jawapanPanitia(a) {
  if (!a.panitia.length) return 'Tiada data panitia. Isi medan Panitia pada halaman Data.';
  return [
    'Kemajuan mengikut panitia:',
    senarai(a.panitia, p => `• ${p.nama} — ${p.selesai}/${p.dijangka} (${p.pc}%) · ${p.guru} guru`, 10),
    a.panitia.length > 10 ? `…dan ${a.panitia.length - 10} panitia lagi.` : ''
  ].filter(Boolean).join('\n');
}

function jawapanPencerap(a) {
  if (!a.pencerap.length) return 'Tiada pencerap. Tambah pencerap pada halaman Data.';
  return [
    `Pencerap: ${a.pencerap.length}`,
    senarai(a.pencerap, p => `• ${nama(p.nama)}${p.jawatan ? ` — ${p.jawatan}` : ''}`, 12)
  ].join('\n');
}

export async function jawabSoalan(soalan, ctx) {
  const q = String(soalan || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const a = await analisisData(ctx);

  if (!q) return 'Sila taip soalan tentang data cerapan.';
  if (/^(salam|hai|hello|hi|assalam|selamat)/.test(q)) {
    return `Salam. Saya Pembantu ${ctx.cfg.app.name}. Saya boleh membaca data guru, pencerap, jadual, skor dan kemajuan cerapan. Cuba tanya “ringkasan”, “siapa tertunggak” atau “purata skor”.`;
  }
  if (/bantuan|apa boleh|boleh buat|fungsi|kemampuan|contoh soalan/.test(q)) {
    return [
      'Saya boleh menjawab soalan seperti:',
      '• “Ringkasan cerapan”',
      '• “Siapa guru belum dicerap?”',
      '• “Apakah cerapan tertunggak?”',
      '• “Purata skor dan taburan band”',
      '• “Kemajuan panitia”',
      '• “Jadual akan datang”',
      '• “Bagaimana nak buat sandaran?”'
    ].join('\n');
  }

  const g = a.guru.find(x => x.nama && q.includes(String(x.nama).toLowerCase()));
  if (g) return jawapanGuru(g, a, ctx.cfg);

  if (/tertunggak|lewat|overdue|tindakan segera/.test(q)) return jawapanTertunggak(a);
  if (/belum dicerap|tiada cerapan|guru belum|belum ada cerapan|belum selesai/.test(q)) return jawapanBelum(a);
  if (/jadual|tarikh|akan datang|minggu|esok|hari ini|terdekat/.test(q)) return jawapanJadual(a);
  if (/purata|skor|markah|band|taburan|cemerlang|baik|sederhana/.test(q)) return jawapanPurata(a);
  if (/panitia|subjek|jabatan/.test(q)) return jawapanPanitia(a);
  if (/pencerap|penyelia/.test(q)) return jawapanPencerap(a);
  if (/laporan|cetak|print/.test(q)) {
    return 'Untuk laporan: buka halaman Laporan, pilih cerapan yang selesai, kemudian tekan Cetak. Pelayar akan membuka dialog cetak; pilih “Save as PDF” untuk simpan fail.';
  }
  if (/sandaran|backup|pulih|restore|salinan/.test(q)) {
    return 'Untuk sandaran: buka halaman Data, bahagian Sandaran, tekan “Muat turun sandaran”. Fail JSON akan dimuat turun. Untuk memulihkan, pilih fail JSON itu; rekod sedia ada digabung dan tidak dipadam.';
  }
  if (/tema|logo|tetapan|identiti|foto|gambar/.test(q)) {
    return 'Buka halaman Tetapan untuk menukar nama sekolah, logo, foto guru dan tema paparan. Logo dan identiti disimpan pada peranti ini; foto guru disimpan dalam pangkalan data pelayar.';
  }
  if (/ringkasan|status|dashboard|keadaan|keseluruhan|berapa|jumlah|progres|kemajuan/.test(q)) {
    return ringkasan(a, ctx.cfg);
  }

  return [
    ringkasan(a, ctx.cfg),
    '',
    'Cuba tanya: “siapa tertunggak”, “purata skor”, “kemajuan panitia” atau “jadual akan datang”.'
  ].join('\n');
}
