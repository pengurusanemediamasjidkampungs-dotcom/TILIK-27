// Pembaca fail CSV/XLSX untuk import senarai nama.
// Tiada pakej luar: CSV diurai sendiri; XLSX dibaca melalui DecompressionStream + DOMParser.
// XLSX = fail ZIP yang mengandungi XML. Kita hanya membaca lembaran pertama.

const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export async function bacaFail(file) {
  const nama = String(file.name || '').toLowerCase();
  if (/\.xlsx$/.test(nama) || /\.xlsm$/.test(nama)) return bacaXlsx(await file.arrayBuffer());
  if (/\.xls$/.test(nama)) {
    throw new Error('Format .xls lama tidak disokong. Buka fail dalam Excel dan simpan sebagai .xlsx atau .csv.');
  }
  if (/\.(csv|txt|tsv)$/.test(nama)) return csvKeBaris(await teksFail(file));
  if (/sheet|excel/.test(file.type || '')) return bacaXlsx(await file.arrayBuffer());
  return csvKeBaris(await teksFail(file));
}

/* ---------- CSV ---------- */
async function teksFail(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { return new TextDecoder('windows-1252').decode(buf); }
}

function kesanPemisah(teks) {
  const baris = (teks.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '');
  let best = ',', max = 0;
  for (const d of [',', ';', '\t']) {
    let n = 0, dalamPetik = false;
    for (let i = 0; i < baris.length; i++) {
      const c = baris[i];
      if (c === '"') dalamPetik = !dalamPetik;
      else if (c === d && !dalamPetik) n++;
    }
    if (n > max) { max = n; best = d; }
  }
  return best;
}

export function csvKeBaris(teks, pemisah) {
  teks = String(teks || '').replace(/^\uFEFF/, '');
  const d = pemisah || kesanPemisah(teks);
  const baris = [];
  let row = [], sel = '', petik = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (petik) {
      if (c === '"') {
        if (teks[i + 1] === '"') { sel += '"'; i++; }
        else petik = false;
      } else sel += c;
    } else if (c === '"') petik = true;
    else if (c === d) { row.push(sel); sel = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++;
      row.push(sel); baris.push(row); row = []; sel = '';
    } else sel += c;
  }
  if (sel !== '' || row.length) { row.push(sel); baris.push(row); }
  return baris.map(r => r.map(x => x.trim())).filter(r => r.some(x => x !== ''));
}

/* ---------- XLSX ---------- */
export async function bacaXlsx(buffer) {
  const zip = await bukaZip(buffer);
  const teks = async p => zip[p] ? new TextDecoder('utf-8').decode(zip[p]) : null;
  const shared = parseShared(await teks('xl/sharedStrings.xml'));
  const sheet = await cariSheet(zip, teks);
  if (!sheet) throw new Error('Fail Excel tidak mempunyai lembaran kerja.');
  return barisXlsx(await teks(sheet), shared);
}

async function bukaZip(buffer) {
  const u8 = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  let eocd = -1;
  const mula = Math.max(0, u8.length - 65557);
  for (let i = u8.length - 22; i >= mula; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Fail bukan XLSX yang sah (ZIP tidak dijumpai).');

  const jumlah = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const zip = {};
  for (let n = 0; n < jumlah; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const kaedah = dv.getUint16(off + 10, true);
    const saiz = dv.getUint32(off + 20, true);
    const nLen = dv.getUint16(off + 28, true);
    const eLen = dv.getUint16(off + 30, true);
    const cLen = dv.getUint16(off + 32, true);
    const lokal = dv.getUint32(off + 42, true);
    const nama = new TextDecoder('utf-8').decode(u8.subarray(off + 46, off + 46 + nLen));
    if (saiz === 0xFFFFFFFF) throw new Error('Fail Excel terlalu besar (ZIP64 tidak disokong).');

    const lNama = dv.getUint16(lokal + 26, true);
    const lExtra = dv.getUint16(lokal + 28, true);
    const mulaData = lokal + 30 + lNama + lExtra;
    const data = u8.subarray(mulaData, mulaData + saiz);
    zip[nama] = kaedah === 0 ? data : await inflate(data);
    off += 46 + nLen + eLen + cLen;
  }
  return zip;
}

async function inflate(data) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('Pelayar ini tidak menyokong fail Excel. Simpan fail sebagai CSV dan cuba lagi.');
  }
  const aliran = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(aliran).arrayBuffer());
}

async function cariSheet(zip, teks) {
  try {
    const wbXml = await teks('xl/workbook.xml');
    const relXml = await teks('xl/_rels/workbook.xml.rels');
    if (wbXml && relXml) {
      const wb = new DOMParser().parseFromString(wbXml, 'application/xml');
      const sheet = wb.getElementsByTagName('sheet')[0];
      const rid = sheet && (sheet.getAttribute('r:id') || sheet.getAttributeNS(NS_R, 'id'));
      if (rid) {
        const rel = new DOMParser().parseFromString(relXml, 'application/xml');
        for (const r of rel.getElementsByTagName('Relationship')) {
          if (r.getAttribute('Id') === rid && r.getAttribute('Target')) {
            const p = new URL(r.getAttribute('Target'), 'http://x/xl/workbook.xml').pathname.replace(/^\//, '');
            if (zip[p]) return p;
          }
        }
      }
    }
  } catch { /* guna lembaran pertama di bawah */ }
  const calon = Object.keys(zip).filter(k => /^xl\/worksheets\/sheet\d+\.xml$/.test(k))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return calon[0] || null;
}

function parseShared(xml) {
  if (!xml) return [];
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  return [...doc.getElementsByTagName('si')].map(si =>
    [...si.getElementsByTagName('t')].map(t => t.textContent).join('')
  );
}

function barisXlsx(xml, shared) {
  const doc = new DOMParser().parseFromString(xml || '', 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('Fail Excel tidak dapat dibaca.');
  const baris = [];
  for (const row of doc.getElementsByTagName('row')) {
    const sel = [];
    for (const c of row.getElementsByTagName('c')) {
      const ref = c.getAttribute('r') || '';
      const kol = ref ? indeksKol(ref) : sel.length;
      const t = c.getAttribute('t');
      let v = '';
      if (t === 'inlineStr') {
        v = [...c.getElementsByTagName('t')].map(x => x.textContent).join('');
      } else {
        const vEl = c.getElementsByTagName('v')[0];
        if (vEl) {
          v = vEl.textContent;
          if (t === 's') v = shared[+v] ?? '';
        }
      }
      sel[kol] = v;
    }
    baris.push(Array.from(sel, x => x ?? ''));
  }
  return baris.map(r => r.map(x => String(x).trim())).filter(r => r.some(x => x !== ''));
}

function indeksKol(ref) {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, '').toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return Math.max(0, n - 1);
}

/* ---------- Padanan tajuk dan gabungan rekod ---------- */
const normal = s => String(s ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const kunciNama = s => String(s ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/\s+/g, ' ').trim();

export function susunBaris(rows, fields) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('Fail kosong atau tiada baris data.');
  const tajuk = rows[0];
  const map = {};
  for (let i = 0; i < tajuk.length; i++) {
    const h = normal(tajuk[i]);
    if (!h) continue;
    const f = fields.find(f => [f.key, f.label, ...(f.aliases || [])].some(x => normal(x) === h));
    if (f && map[f.key] == null) map[f.key] = i;
  }

  let data;
  if (Object.keys(map).length) {
    data = rows.slice(1);
  } else {
    const satuLajur = rows.every(r => r.filter(x => String(x).trim() !== '').length <= 1);
    if (!satuLajur) throw new Error('Baris pertama mesti tajuk: ' + fields.map(f => f.label).join(', ') + '.');
    data = rows;
    map[fields[0].key] = 0;
  }
  if (!data.length) throw new Error('Tiada baris data selepas baris tajuk.');
  return { map, data };
}

export function gabungRekod(sedia, data, map, fields) {
  const fNama = fields.find(f => f.required) || fields[0];
  const iNama = map[fNama.key];
  if (iNama == null) throw new Error(`Lajur "${fNama.label}" tidak dijumpai dalam fail.`);

  const peta = new Map();
  for (const r of sedia) {
    const k = kunciNama(r[fNama.key]);
    if (k && !peta.has(k)) peta.set(k, r);
  }

  const tambah = [], kemas = [];
  let sama = 0, langkau = 0;
  const sebab = new Map();
  const catat = m => sebab.set(m, (sebab.get(m) || 0) + 1);
  const dilihat = new Set();

  for (const row of data) {
    const nama = String(row[iNama] ?? '').replace(/\s+/g, ' ').trim();
    if (!nama) { langkau++; catat('baris tanpa nama'); continue; }
    const k = kunciNama(nama);
    if (dilihat.has(k)) { langkau++; catat('nama berulang dalam fail'); continue; }
    dilihat.add(k);

    const nilai = {};
    for (const f of fields) {
      const i = map[f.key];
      if (i == null) continue;
      const v = String(row[i] ?? '').trim();
      if (v) nilai[f.key] = v;
    }

    const ada = peta.get(k);
    if (ada) {
      const baru = { ...ada };
      let ubah = false;
      for (const [fk, fv] of Object.entries(nilai)) {
        if (fk === fNama.key) continue; // kekalkan ejaan nama sedia ada
        if (baru[fk] !== fv) { baru[fk] = fv; ubah = true; }
      }
      if (ubah) kemas.push(baru); else sama++;
    } else {
      const rec = { ...nilai, [fNama.key]: nama };
      peta.set(k, rec);
      tambah.push(rec);
    }
  }

  return {
    tambah, kemas, sama, langkau,
    sebab: [...sebab].map(([m, n]) => `${n} ${m}`)
  };
}
