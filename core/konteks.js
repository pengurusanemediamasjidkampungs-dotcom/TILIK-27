// Konteks penuh untuk chatbot: identiti sistem, semua entiti/data pada
// peranti, analisis cerapan dan waktu solat Malaysia. Tiada data sekolah
// ditaip di sini; semuanya dibaca daripada config dan IndexedDB.

import { analisisData } from './analisis.js';
import {
  tarikhMalaysia, masaMalaysia, paparMasa, labelTarikh, bakiTeks,
  cariSeterusnya, tambahHari
} from './masa.js';
import { ringkasanAnalisis, cadanganAnalisis, ringkasanEntiti } from './rumusan.js';
import { cariGlobal, teksCarianKonteks } from './carian.js';

const had = (v, min, max) => Math.max(min, Math.min(max, Math.floor(Number(v) || 0)));

let cacheSolat = null;

// Baca config/waktu-solat.json sekali sahaja bagi setiap muat halaman.
export async function muatSolat(ctx) {
  if (!cacheSolat) {
    cacheSolat = ctx.j('config/waktu-solat.json');
    cacheSolat.catch(() => { cacheSolat = null; });
  }
  return cacheSolat;
}

// Waktu solat untuk tarikh tertentu (lalai: hari ini di Malaysia).
// next boleh menjangkau ke Subuh esok selepas Isya.
export async function bacaSolat(ctx, tarikh = tarikhMalaysia()) {
  const cfg = await muatSolat(ctx);
  const senarai = Array.isArray(cfg.waktu) ? cfg.waktu : [];
  const hari = (cfg.hari || []).find(h => h.tarikh === tarikh) || null;
  const hariIni = tarikhMalaysia();
  const sekarang = new Date();
  const adalahHariIni = tarikh === hariIni;
  let next = adalahHariIni && hari ? cariSeterusnya(hari, senarai, sekarang) : null;
  let esok = false;
  if (adalahHariIni && hari && !next) {
    const hariEsok = (cfg.hari || []).find(h => h.tarikh === tambahHari(tarikh, 1));
    const calon = hariEsok ? cariSeterusnya(hariEsok, senarai, sekarang) : null;
    if (calon) { next = calon; esok = true; }
  }
  return { cfg, hari, senarai, next, esok, tarikh };
}

function rekodRingkas(rec, def) {
  const foto = new Set((def?.fields || []).filter(f => f.type === 'foto').map(f => f.key));
  const out = {};
  for (const [k, v] of Object.entries(rec || {})) {
    if (foto.has(k) || v == null || v === '') continue;
    if (typeof v === 'string') {
      if (/^data:image\//i.test(v)) continue;
      out[k] = v.length > 400 ? `${v.slice(0, 400)}…` : v;
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      out[k] = v;
    } else {
      const s = JSON.stringify(v);
      out[k] = s.length > 400 ? `${s.slice(0, 400)}…` : v;
    }
  }
  return out;
}

function teksEntiti(senaraiEntiti, maxRekod, maxAksara) {
  const bahagian = [];
  let jumlahAksara = 0;
  let dipotong = false;
  for (const e of senaraiEntiti) {
    const baris = [`${e.label} (${e.key}) — ${e.rows.length} rekod`];
    const hadRekod = Math.min(e.rows.length, maxRekod);
    for (let i = 0; i < hadRekod; i++) {
      if (jumlahAksara >= maxAksara) { dipotong = true; break; }
      const satu = JSON.stringify(rekodRingkas(e.rows[i], e.def));
      if (jumlahAksara + satu.length > maxAksara) { dipotong = true; break; }
      jumlahAksara += satu.length;
      baris.push(`  ${i + 1}. ${satu}`);
    }
    if (e.rows.length > hadRekod) baris.push(`  … dan ${e.rows.length - hadRekod} rekod lagi.`);
    if (dipotong) baris.push('  … data dipotong kerana had panjang konteks.');
    bahagian.push(baris.join('\n'));
    if (dipotong) break;
  }
  return bahagian.join('\n\n');
}

// Bina semua nilai yang boleh dipakai dalam templat config.
export async function petaKonteks(ctx, pilihan = {}) {
  const a = await analisisData(ctx);
  const maxRekod = had(pilihan.maxRekod ?? 100, 1, 1000);

  const senaraiEntiti = [];
  for (const [key, def] of Object.entries(ctx.ent || {})) {
    if (key === 'audit') continue;
    senaraiEntiti.push({
      key,
      label: def?.label || key,
      def,
      rows: await ctx.store.all(key)
    });
  }

  let solat = null;
  try { solat = await bacaSolat(ctx); } catch { /* data solat tidak tersedia */ }

  const peta = {
    'app.name': ctx.cfg.app.name || '',
    'app.school': ctx.cfg.app.school || '',
    'app.year': String(ctx.cfg.app.year ?? ''),
    'sistem.halaman': (ctx.cfg.pages || []).map(p => p.label).join(', '),
    'sistem.entiti': senaraiEntiti.map(e => e.label).join(', '),
    'sistem.kitaran': (ctx.cfg.cycles || []).join(', '),
    'sistem.instrumen': ctx.cfg.defaultInstrument || '',
    'data.ringkasan': ringkasanEntiti(senaraiEntiti),
    'data.jumlah': String(senaraiEntiti.reduce((n, e) => n + e.rows.length, 0)),
    'analisis.ringkasan': ringkasanAnalisis(a, ctx.cfg),
    'analisis.cadangan': cadanganAnalisis(a),
    'analisis.guru': String(a.guru.length),
    'analisis.pencerap': String(a.pencerap.length),
    'analisis.dijangka': String(a.dijangka),
    'analisis.selesai': String(a.selesaiBil),
    'analisis.belum': String(a.belum),
    'analisis.peratus': String(a.peratusSiap),
    'analisis.purata': String(a.purata),
    'analisis.band': a.bandPurata || '',
    'analisis.tertunggak': String(a.lewat.length),
    'analisis.akan_datang': String(a.akan.length),
    'analisis.tanpa_tarikh': String(a.tanpaTarikh.length),
    'analisis.guru_belum': String(a.guruBelum.length),
    'analisis.panitia': a.panitia.map(p => `${p.nama} ${p.selesai}/${p.dijangka} (${p.pc}%)`).join('; '),
    'analisis.kitaran': a.kitaran.map(k => `${k.nama} ${k.selesai}/${k.dijangka} (${k.pc}%)`).join('; '),
    'analisis.band_taburan': a.bands.map((b, i) => `${b.label} ${a.bandKira[i]}`).join('; '),
    'tarikh': labelTarikh(tarikhMalaysia()),
    'tarikh.iso': tarikhMalaysia(),
    'masa': masaMalaysia()
  };

  for (const e of senaraiEntiti) {
    peta[`data.${e.key}.bil`] = String(e.rows.length);
  }

  if (solat?.cfg) {
    peta['solat.lokasi'] = [solat.cfg.lokasi, solat.cfg.zon ? `Zon ${solat.cfg.zon}` : ''].filter(Boolean).join(' · ');
    peta['solat.sumber'] = solat.cfg.sumberPendek || solat.cfg.sumber || '';
    peta['solat.tarikh'] = solat.hari ? labelTarikh(solat.hari.tarikh) : '';
    peta['solat.hari'] = solat.hari?.hari || '';
    peta['solat.hijri'] = solat.hari?.hijri || '';
    if (solat.hari) {
      for (const w of solat.senarai) {
        peta[`solat.${w.key}`] = paparMasa(solat.hari.waktu[w.key]);
        peta[`solat.${w.key}.label`] = w.label;
      }
    }
    peta['solat.seterusnya'] = solat.next
      ? `${solat.next.label} ${paparMasa(solat.next.nilai)}${solat.esok ? ' (esok)' : ''}`
      : '';
    peta['solat.baki'] = solat.next ? bakiTeks(solat.next.baki) : '';
    if (!solat.hari) {
      const awal = solat.cfg.hari?.[0]?.tarikh;
      const akhir = solat.cfg.hari?.[solat.cfg.hari.length - 1]?.tarikh;
      peta['solat.status'] = awal && akhir
        ? `Tiada data untuk ${labelTarikh(tarikhMalaysia())}. Data tersedia ${labelTarikh(awal)} hingga ${labelTarikh(akhir)}.`
        : 'Tiada data waktu solat.';
    } else if (!solat.next) {
      peta['solat.status'] = 'Semua waktu solat hari ini telah berlalu.';
    } else {
      peta['solat.status'] = `Waktu seterusnya: ${peta['solat.seterusnya']}`;
    }

    peta['solat.ringkasan'] = solat.hari
      ? [
          solat.senarai.map(w => `${w.label} ${peta[`solat.${w.key}`]}`).join(' · '),
          peta['solat.seterusnya'] ? `Seterusnya: ${peta['solat.seterusnya']}${peta['solat.baki'] ? ` (baki ${peta['solat.baki']})` : ''}` : ''
        ].filter(Boolean).join('\n')
      : peta['solat.status'];
  }

  return { peta, analisis: a, entiti: senaraiEntiti, solat, maxRekod };
}

// Isi placeholder {{kunci}} dalam templat daripada config.
export function isiTemplate(templat, peta) {
  return String(templat || '').replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => peta[k] ?? '');
}

// Teks konteks penuh untuk AI. Semua entiti dibaca, foto dan data imej
// dikecualikan, dan panjang keseluruhan dihadkan supaya permintaan kekal pantas.
export async function konteksPenuh(ctx, pilihan = {}) {
  const { peta, entiti, solat } = await petaKonteks(ctx, pilihan);
  const maxRekod = had(pilihan.maxRekod ?? 100, 1, 1000);
  const maxAksara = had(pilihan.maxAksara ?? 24000, 1000, 120000);
  const waktuTeks = solat?.hari
    ? solat.senarai.map(w => `${w.label} ${peta[`solat.${w.key}`]}`).join(', ')
    : '';
  let carianTeks = '';
  if (pilihan.soalan) {
    try {
      const hasil = await cariGlobal(ctx, pilihan.soalan, { maks: 6, sumber: entiti });
      if (hasil.hasil.length) carianTeks = teksCarianKonteks(hasil);
    } catch { /* carian pilihan sahaja */ }
  }

  return [
    'SISTEM',
    `- Aplikasi: ${peta['app.name']}`,
    `- Sekolah: ${peta['app.school']}`,
    `- Sesi: ${peta['app.year']}`,
    `- Kitaran: ${peta['sistem.kitaran'] || '—'}`,
    `- Halaman: ${peta['sistem.halaman'] || '—'}`,
    `- Entiti: ${peta['sistem.entiti'] || '—'}`,
    `- Masa Malaysia: ${peta.tarikh}, ${peta.masa}`,
    '',
    'WAKTU SOLAT',
    peta['solat.lokasi'] ? `- Lokasi: ${peta['solat.lokasi']}` : '- Tiada data waktu solat.',
    peta['solat.tarikh'] ? `- Tarikh: ${peta['solat.tarikh']} (${peta['solat.hari']}, ${peta['solat.hijri']})` : '',
    ...(peta['solat.tarikh']
      ? [
          `- Waktu: ${waktuTeks || '—'}`,
          `- Seterusnya: ${peta['solat.seterusnya'] || '—'}${peta['solat.baki'] ? ` (baki ${peta['solat.baki']})` : ''}`
        ]
      : [`- Status: ${peta['solat.status'] || 'Tiada data waktu solat.'}`]),
    '',
    'ANALISIS CERAPAN',
    peta['analisis.ringkasan'],
    '',
    'CADANGAN OTOMATIK',
    peta['analisis.cadangan'],
    '',
    ...(carianTeks ? ['HASIL CARIAN RELEVAN', carianTeks, ''] : []),
    'SEMUA DATA PADA PERANTI',
    teksEntiti(entiti, maxRekod, maxAksara)
  ].filter(x => x !== '').join('\n');
}
