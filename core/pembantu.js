// Pembantu data TILIK: jawapan tempatan tanpa API, berdasarkan rekod sebenar.
// Jika mod AI diaktifkan, core/ai.js akan menerima konteks penuh daripada
// core/konteks.js. Tiada data sekolah ditaip dalam fail ini.

import { analisisData } from './analisis.js';
import { bacaSolat } from './konteks.js';
import { paparMasa, labelTarikh, masaMalaysia, bakiTeks, tarikhMalaysia } from './masa.js';
import { ringkasanAnalisis, cadanganAnalisis, barisJadual, ringkasanEntiti } from './rumusan.js';

const senarai = (arr, fn, max = 6) => arr.slice(0, max).map(fn).join('\n');
const nama = v => String(v || '').trim() || '—';
const pc = n => `${Math.round(Number(n) || 0)}%`;

function labelLokasi(cfg) {
  return [cfg.lokasi, cfg.zon ? `Zon ${cfg.zon}` : ''].filter(Boolean).join(' · ');
}

function barisWaktu(hari, senaraiWaktu, waktuDiminta = null) {
  return senaraiWaktu.map(w => {
    const tanda = waktuDiminta && waktuDiminta.key === w.key ? '→ ' : '• ';
    return `${tanda}${w.label}: ${paparMasa(hari.waktu[w.key])}`;
  }).join('\n');
}

function teksHariSolat(solat, { tajuk = '', waktuDiminta = null } = {}) {
  const { cfg, hari, senarai: senaraiWaktu, next, esok } = solat;
  if (!hari) return '';
  const baris = [
    `${tajuk || 'Waktu solat'} ${labelTarikh(hari.tarikh)}${cfg.lokasi ? ` · ${labelLokasi(cfg)}` : ''}`,
    barisWaktu(hari, senaraiWaktu, waktuDiminta),
    hari.hijri ? `Hijri: ${hari.hijri}` : ''
  ];
  if (next) {
    baris.push(`Seterusnya: ${next.label} ${paparMasa(next.nilai)}${esok ? ' (esok)' : ''} · baki ${bakiTeks(next.baki)}`);
  } else if (hari.tarikh === tarikhMalaysia()) {
    baris.push('Semua waktu solat hari ini telah berlalu.');
  }
  return baris.filter(Boolean).join('\n');
}

async function jawapanMasa(ctx, q) {
  let solat;
  try {
    solat = await bacaSolat(ctx);
  } catch {
    return 'Data waktu solat tidak dapat dimuatkan. Pastikan config/waktu-solat.json tersedia.';
  }

  const padananTarikh = /(\d{4}-\d{2}-\d{2})/.exec(q);
  if (padananTarikh && padananTarikh[1] !== solat.tarikh) {
    try { solat = await bacaSolat(ctx, padananTarikh[1]); }
    catch { return 'Tarikh itu tidak sah.'; }
  }

  const { cfg, hari, senarai: senaraiWaktu } = solat;
  const waktuDiminta = senaraiWaktu.find(w =>
    q.includes(String(w.label).toLowerCase()) || q.includes(String(w.key).toLowerCase())
  ) || null;

  const awal = cfg.hari?.[0]?.tarikh;
  const akhir = cfg.hari?.[cfg.hari.length - 1]?.tarikh;
  const julat = awal && akhir ? `${labelTarikh(awal)} hingga ${labelTarikh(akhir)}` : '';

  if (!hari) {
    const tarikh = padananTarikh?.[1] || tarikhMalaysia();
    const baris = [`Tiada data waktu solat untuk ${labelTarikh(tarikh)}.`];
    if (julat) baris.push(`Data tersedia: ${julat}.`);
    if (cfg.hari?.length) {
      const pertama = await bacaSolat(ctx, cfg.hari[0].tarikh);
      baris.push('', teksHariSolat(pertama, { tajuk: 'Jadual terawal:' }));
    }
    return baris.filter(Boolean).join('\n');
  }

  const baris = [teksHariSolat(solat, { waktuDiminta })];
  const mula = tarikhMalaysia();
  if (mula < awal || mula > akhir) {
    baris.push('', `Nota: hari ini ${labelTarikh(mula)} tiada dalam data. Data hanya ${julat}.`);
  }
  if (waktuDiminta && !padananTarikh) {
    baris.push('', `Waktu ${waktuDiminta.label} pada ${labelTarikh(hari.tarikh)} ialah ${paparMasa(hari.waktu[waktuDiminta.key])}.`);
  }
  return baris.filter(Boolean).join('\n');
}

async function jawapanSistem(ctx) {
  const senaraiEntiti = [];
  for (const [key, def] of Object.entries(ctx.ent || {})) {
    senaraiEntiti.push({ key, label: def?.label || key, rows: await ctx.store.all(key) });
  }
  const cfg = ctx.cfg;
  const baris = [
    `Sistem ${cfg.app.name} · ${cfg.app.school} · Sesi ${cfg.app.year}`,
    `Halaman: ${(cfg.pages || []).map(p => p.label).join(', ') || '—'}`,
    `Kitaran: ${(cfg.cycles || []).join(', ') || '—'}`,
    `Instrumen lalai: ${cfg.defaultInstrument || '—'}`,
    '',
    'Entiti dan data pada peranti ini:',
    ringkasanEntiti(senaraiEntiti),
    `Jumlah keseluruhan: ${senaraiEntiti.reduce((n, e) => n + e.rows.length, 0)} rekod`,
    '',
    `Masa Malaysia: ${labelTarikh(tarikhMalaysia())}, ${masaMalaysia()}`
  ];
  try {
    const solat = await bacaSolat(ctx);
    if (solat.hari) {
      baris.push(`Waktu solat: ${solat.senarai.map(w => `${w.label} ${paparMasa(solat.hari.waktu[w.key])}`).join(' · ')}`);
      if (solat.next) baris.push(`Seterusnya: ${solat.next.label} ${paparMasa(solat.next.nilai)}${solat.esok ? ' (esok)' : ''} · baki ${bakiTeks(solat.next.baki)}`);
    } else {
      const awal = solat.cfg.hari?.[0]?.tarikh;
      const akhir = solat.cfg.hari?.[solat.cfg.hari.length - 1]?.tarikh;
      baris.push(`Waktu solat: tiada data untuk hari ini${awal && akhir ? `; data tersedia ${labelTarikh(awal)} hingga ${labelTarikh(akhir)}` : ''}.`);
    }
  } catch { /* data solat tidak tersedia */ }
  return baris.join('\n');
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
  baris.push(`Masa Malaysia: ${labelTarikh(tarikhMalaysia())}, ${masaMalaysia()}`);
  try {
    const solat = await bacaSolat(ctx);
    if (solat.hari) {
      baris.push('Waktu solat hari ini: ' + solat.senarai.map(w => `${w.label} ${paparMasa(solat.hari.waktu[w.key])}`).join('; '));
    }
  } catch { /* data solat tidak tersedia */ }
  return baris.join('\n');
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
      const d = r.tarikh ? new Date(`${r.tarikh}T00:00:00`) : null;
      return `• ${nama(r.guru)} · ${nama(r.kitaran)} — ${d ? labelTarikh(r.tarikh) : r.tarikh}`;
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

function jawapanCadangan(a, cfg) {
  return [
    `Draf cadangan untuk ${cfg.app.school} · ${cfg.app.year}`,
    '',
    cadanganAnalisis(a),
    '',
    'Petua: tekan menu shortcut "Draf cadangan" untuk jana draf penuh, kemudian "Guna dalam laporan" untuk masukkan teks ke medan Catatan dan cadangan pada halaman Cerapan.'
  ].join('\n');
}

export async function jawabSoalan(soalan, ctx) {
  const q = String(soalan || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const a = await analisisData(ctx);

  if (!q) return 'Sila taip soalan tentang data cerapan.';
  if (/^(salam|hai|hello|hi|assalam|selamat)/.test(q)) {
    return `Salam. Saya Pembantu ${ctx.cfg.app.name}. Saya boleh membaca data guru, pencerap, jadual, skor, kemajuan cerapan, masa Malaysia dan waktu solat. Cuba tanya “ringkasan”, “siapa tertunggak”, “purata skor” atau “waktu solat hari ini”.`;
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
      '• “Waktu solat hari ini” / “Pukul berapa sekarang?”',
      '• “Draf cadangan laporan”',
      '• “Apa data dan sistem yang ada?”',
      '• “Bagaimana nak buat sandaran?”'
    ].join('\n');
  }

  if (/waktu solat|solat|subuh|zohor|asar|maghrib|isya|imsak|syuruq|berbuka|sahur|hijri|kalendar islam/.test(q)) {
    return jawapanMasa(ctx, q);
  }
  if (/pukul berapa|jam berapa|masa sekarang|waktu sekarang|tarikh hari ini|hari ini tarikh|sekarang pukul/.test(q)) {
    return [
      `Tarikh hari ini: ${labelTarikh(tarikhMalaysia())} (waktu Malaysia)`,
      `Masa sekarang: ${masaMalaysia()}`
    ].join('\n');
  }
  if (/semua data|data apa|data sistem|sistem|entiti|medan|halaman|menu|config|berapa rekod|jumlah rekod|bilangan rekod/.test(q)) {
    return jawapanSistem(ctx);
  }
  if (/draf laporan|draf cadangan|cadangan laporan|report cadangan|cadangan|saran|penambahbaikan|tindakan susulan/.test(q)) {
    return jawapanCadangan(a, ctx.cfg);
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
    return 'Untuk laporan: buka halaman Laporan, pilih cerapan yang selesai, kemudian tekan Cetak. Pelayar akan membuka dialog cetak; pilih “Save as PDF” untuk simpan fail. Anda juga boleh jana draf cadangan melalui menu shortcut chatbot.';
  }
  if (/sandaran|backup|pulih|restore|salinan/.test(q)) {
    return 'Untuk sandaran: buka halaman Data, bahagian Sandaran, tekan “Muat turun sandaran”. Fail JSON akan dimuat turun. Untuk memulihkan, pilih fail JSON itu; rekod sedia ada digabung dan tidak dipadam.';
  }
  if (/tema|logo|tetapan|identiti|foto|gambar/.test(q)) {
    return 'Buka halaman Tetapan untuk menukar nama sekolah, logo, foto guru dan tema paparan. Logo dan identiti disimpan pada peranti ini; foto guru disimpan dalam pangkalan data pelayar.';
  }
  if (/ringkasan|status|dashboard|keadaan|keseluruhan|berapa|jumlah|progres|kemajuan/.test(q)) {
    return ringkasanAnalisis(a, ctx.cfg);
  }

  return [
    ringkasanAnalisis(a, ctx.cfg),
    '',
    'Cuba tanya: “siapa tertunggak”, “purata skor”, “kemajuan panitia”, “jadual akan datang” atau “waktu solat hari ini”.'
  ].join('\n');
}
