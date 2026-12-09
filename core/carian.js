// Carian global merentas semua entiti dalam IndexedDB.
// Metadata carian (medan utama, halaman, medan tambahan) datang daripada
// config/carian.json; label medan daripada config/entities.json.
// Tiada data sekolah ditaip dalam fail ini.

const HENTI = new Set([
  'yang', 'dan', 'atau', 'untuk', 'dengan', 'dalam', 'pada', 'di', 'ke',
  'dari', 'daripada', 'apa', 'apakah', 'adakah', 'ada', 'tak', 'tidak',
  'saya', 'nak', 'mahu', 'cari', 'search', 'jumpa', 'geledah', 'tunjuk',
  'senarai', 'data', 'rekod', 'maklumat', 'tentang', 'berkenaan', 'bagi',
  'oleh', 'ini', 'itu', 'ialah', 'juga', 'sudah', 'belum', 'boleh', 'kah',
  'lah', 'nya'
]);

let cache = null;

const normal = v => String(v ?? '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

const token = v => [...new Set(normal(v).split(/[^\p{L}\p{N}]+/u).filter(t => t.length >= 2))];

const ringkas = (v, max = 90) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

function nilai(rec, key) {
  const v = rec?.[key];
  if (v == null) return '';
  let s;
  if (typeof v === 'string') s = v;
  else if (typeof v === 'number' || typeof v === 'boolean') s = String(v);
  else {
    try { s = JSON.stringify(v); } catch { return ''; }
  }
  if (/^data:image\//i.test(s)) return '';
  return s.slice(0, 4000);
}

async function muatCarian(ctx) {
  if (!cache) {
    cache = ctx.j('config/carian.json').catch(() => ({}));
  }
  return cache;
}

async function bacaSumber(ctx) {
  const keys = Object.keys(ctx.ent || {}).filter(k => k !== 'audit');
  const rows = await Promise.all(keys.map(k => ctx.store.all(k).catch(() => [])));
  return keys.map((key, i) => ({ key, def: ctx.ent[key], rows: rows[i] }));
}

function medanCarian(e, c, rec, induk) {
  const def = e.def || {};
  const senarai = Array.isArray(c.medan) ? c.medan : (def.fields || []).map(f => f.key);
  const medan = [];
  for (const key of [...new Set(senarai)]) {
    const f = (def.fields || []).find(x => x.key === key);
    if (f?.type === 'foto') continue;
    const asal = nilai(rec, key);
    if (!asal) continue;
    medan.push({ key, label: f?.label || c.labelMedan?.[key] || key, asal, teks: normal(asal), kata: token(asal) });
  }
  if (induk?.rekod) {
    const asal = nilai(induk.rekod, induk.tajuk);
    if (asal) {
      medan.push({
        key: `induk.${induk.tajuk}`,
        label: induk.label,
        asal,
        teks: normal(asal),
        kata: token(asal)
      });
    }
  }
  return medan;
}

// Padanan perkataan penuh atau awalan (minimum 3 aksara) supaya "ali"
// tidak memadankan "kualiti", tetapi "sain" masih memadankan "Sains".
const padanKata = (kata, t) => kata.includes(t) || (t.length >= 3 && kata.some(k => k.startsWith(t)));

export async function cariGlobal(ctx, soalan, pilihan = {}) {
  const qAsal = String(soalan ?? '').replace(/\s+/g, ' ').trim();
  const q = normal(qAsal).trim();
  const tokens = token(q).filter(t => !HENTI.has(t));
  const conf = await muatCarian(ctx);
  const min = Math.max(1, Number(conf.minPanjang) || 2);
  const maks = Math.max(1, Number(pilihan.maks ?? conf.maksHasil) || 8);
  const kosong = { q, qAsal, tokens, total: 0, hasil: [] };
  if (!q || q.length < min || !tokens.length) return kosong;

  const sumber = pilihan.sumber || await bacaSumber(ctx);
  const petaInduk = new Map();
  const hasil = [];

  for (const e of sumber) {
    const c = conf.entiti?.[e.key] || {};
    const def = e.def || {};
    const utama = c.utama || (def.fields || []).find(f => f.type !== 'foto')?.key || '';
    const tajukKeys = Array.isArray(c.tajuk) && c.tajuk.length ? c.tajuk : [utama];
    const labelKata = token(def.label || e.key);
    let induk = null;
    if (c.induk?.entiti) {
      const ibu = sumber.find(s => s.key === c.induk.entiti);
      if (ibu && !petaInduk.has(c.induk.entiti)) {
        const map = new Map();
        for (const r of ibu.rows || []) if (r.id) map.set(r.id, r);
        petaInduk.set(c.induk.entiti, map);
      }
      const f = (ibu?.def?.fields || []).find(x => x.key === c.induk.tajuk);
      induk = {
        map: petaInduk.get(c.induk.entiti),
        medan: c.induk.medan,
        tajuk: c.induk.tajuk,
        label: f?.label || 'Ibu'
      };
    }

    for (const rec of e.rows || []) {
      const ibuRekod = induk?.map?.get(rec[induk.medan]) || null;
      const medan = medanCarian(e, c, rec, induk ? { rekod: ibuRekod, ...induk } : null);
      if (!medan.length) continue;

      const utamaMedan = medan.find(m => m.key === utama);
      const utamaTeks = utamaMedan?.teks || medan[0]?.teks || '';
      const utamaKata = utamaMedan?.kata || medan[0]?.kata || [];
      const semuaTeks = medan.map(m => m.teks).join(' ');
      let skor = 0;
      if (utamaTeks.includes(q)) skor += 60;
      else if (semuaTeks.includes(q)) skor += 25;

      let kena = 0;
      for (const t of tokens) {
        if (padanKata(utamaKata, t)) { skor += t.length >= 3 ? 12 : 8; kena++; continue; }
        if (medan.some(m => m.key !== utama && padanKata(m.kata, t))) { skor += t.length >= 3 ? 5 : 3; kena++; continue; }
        if (padanKata(labelKata, t)) { skor += 2; kena++; }
      }
      if (kena === tokens.length) skor += 15;
      if (tokens.every(t => padanKata(labelKata, t))) skor += 25;
      if (!skor) continue;

      const tajuk = tajukKeys.map(k => nilai(rec, k)).filter(Boolean).join(' · ') || '(tanpa tajuk)';
      const medanHasil = medan
        .filter(m => m.key !== utama && !tajukKeys.includes(m.key))
        .filter(m => tokens.some(t => padanKata(m.kata, t)))
        .slice(0, 2)
        .map(m => ({ label: m.label, nilai: ringkas(m.asal) }));

      hasil.push({
        entiti: e.key,
        label: def.label || e.key,
        tajuk: ringkas(tajuk, 100),
        medan: medanHasil,
        halaman: c.halaman || '',
        skor
      });
    }
  }

  hasil.sort((a, b) => b.skor - a.skor || a.label.localeCompare(b.label, 'ms') || a.tajuk.localeCompare(b.tajuk, 'ms'));
  return { q, qAsal, tokens, total: hasil.length, hasil: hasil.slice(0, maks) };
}

export function pautanCarian(hasil, ctx) {
  const peta = new Map();
  for (const r of hasil.hasil || []) {
    for (const id of [].concat(r.halaman || [])) {
      if (!id || peta.has(id)) continue;
      const p = (ctx.cfg?.pages || []).find(x => x.id === id);
      if (p) peta.set(id, { label: p.label, hash: `#/${id}` });
    }
  }
  return [...peta.values()].slice(0, 3);
}

export function teksCarian(hasil, ctx) {
  const q = hasil.qAsal || hasil.q || '';
  if (!hasil.hasil.length) {
    const labels = Object.values(ctx.ent || {}).map(e => e.label).filter(Boolean).join(', ');
    return [
      `Tiada rekod sepadan dengan “${q}”.`,
      labels ? `Carian merentas: ${labels}.` : '',
      'Cuba nama penuh, panitia, tajuk aduan/memo atau tarikh.'
    ].filter(Boolean).join('\n');
  }

  const baris = [`Hasil carian “${q}” — ${hasil.total} rekod`, ''];
  hasil.hasil.forEach((r, i) => {
    baris.push(`${i + 1}. ${r.label}: ${r.tajuk}`);
    if (r.medan.length) baris.push(`   ${r.medan.map(m => `${m.label}: ${m.nilai}`).join(' · ')}`);
  });
  if (hasil.total > hasil.hasil.length) {
    baris.push('', `… dan ${hasil.total - hasil.hasil.length} lagi. Persempit carian dengan nama, panitia atau tarikh.`);
  }
  return baris.join('\n');
}

export function teksBantuanCarian(ctx) {
  const labels = Object.values(ctx.ent || {}).map(e => e.label).filter(Boolean);
  const contoh = labels.slice(0, 3).map(l => `cari ${l.toLowerCase()}`);
  return [
    'Carian data global merentas semua rekod pada peranti.',
    labels.length ? `Entiti: ${labels.join(', ')}.` : '',
    contoh.length ? `Taip: ${contoh.join(' · ')}` : 'Taip: cari <kata kunci>'
  ].filter(Boolean).join('\n');
}

export function teksCarianKonteks(hasil) {
  return (hasil.hasil || []).map(r => {
    const butiran = r.medan.length
      ? ` — ${r.medan.map(m => `${m.label}: ${m.nilai}`).join('; ')}`
      : '';
    return `- [${r.label}] ${r.tajuk}${butiran}`;
  }).join('\n');
}
