#!/usr/bin/env node
/* Penjana latest_system_file.json
   Imbas pokok projek, rekod saiz fail, cap masa dan ringkasan.
   Jalankan: node tools/manifest.js
   Fail ini tidak menyentuh data pengguna dan tidak memuat naik apa-apa. */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'latest_system_file.json');

const ABAI = new Set(['.git', 'node_modules', '_ujian', 'backup', 'sandaran', 'data', '.idea', '.vscode']);
const ABAI_FAIL = new Set(['.env', 'latest_system_file.json', '.DS_Store', 'Thumbs.db']);
const TEKS = new Set(['.js', '.mjs', '.cjs', '.json', '.html', '.css', '.md', '.txt', '.bat', '.ps1', '.report', '.svg', '.yml', '.yaml', '.gitignore']);
const HASH_MAKS = 2 * 1024 * 1024;

const rel = p => path.relative(ROOT, p).split(path.sep).join('/') || '.';
const kb = n => Math.round(n / 1024 * 10) / 10;
const tarikh = d => d.toISOString();
const tarikhTempatan = d => d.toLocaleString('sv-SE');

function patutAbai(nama, penuh) {
  if (ABAI.has(nama)) return true;
  if (ABAI_FAIL.has(nama)) return true;
  if (nama.startsWith('.env.')) return nama !== '.env.example';
  if (/\.(log|tmp|bak|backup\.json)$/i.test(nama)) return true;
  return false;
}

function failInfo(penuh) {
  let st;
  try { st = fs.statSync(penuh); } catch { return null; }
  if (!st.isFile()) return null;
  const ext = path.extname(penuh).toLowerCase();
  const info = {
    path: rel(penuh),
    name: path.basename(penuh),
    ext: ext || '(tiada)',
    size: st.size,
    sizeKB: kb(st.size),
    mtime: tarikh(st.mtime),
    mtimeLocal: tarikhTempatan(st.mtime)
  };
  if (TEKS.has(ext) || path.basename(penuh) === '.gitignore') {
    try {
      const isi = fs.readFileSync(penuh, 'utf8');
      info.lines = isi.split(/\r?\n/).length;
      if (st.size <= HASH_MAKS) {
        info.sha256 = crypto.createHash('sha256').update(isi).digest('hex').slice(0, 16);
      }
    } catch { /* fail binari atau tidak boleh dibaca */ }
  } else if (st.size <= HASH_MAKS) {
    try {
      info.sha256 = crypto.createHash('sha256').update(fs.readFileSync(penuh)).digest('hex').slice(0, 16);
    } catch { /* abaikan */ }
  }
  return info;
}

function imbas(dir) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return null; }
  entries = entries
    .filter(e => !patutAbai(e.name, path.join(dir, e.name)))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name, 'ms', { numeric: true, sensitivity: 'base' });
    });

  const children = [];
  for (const e of entries) {
    const penuh = path.join(dir, e.name);
    if (e.isDirectory()) {
      const anak = imbas(penuh);
      if (anak) children.push(anak);
    } else if (e.isFile()) {
      const info = failInfo(penuh);
      if (info) children.push({ type: 'file', ...info });
    }
  }
  const files = children.reduce((n, c) => n + (c.type === 'file' ? 1 : c.files), 0);
  const size = children.reduce((n, c) => n + (c.type === 'file' ? c.size : c.size), 0);
  return {
    type: 'dir',
    name: path.basename(dir) || '.',
    path: rel(dir),
    files,
    size,
    sizeKB: kb(size),
    children
  };
}

function ratakan(node, out = []) {
  for (const c of node.children || []) {
    if (c.type === 'file') out.push(c);
    else ratakan(c, out);
  }
  return out;
}

function ringkasanFolder(files) {
  const peta = new Map();
  for (const f of files) {
    const bahagian = f.path.split('/');
    const folder = bahagian.length > 1 ? bahagian[0] : '(akar)';
    const o = peta.get(folder) || { folder, files: 0, size: 0 };
    o.files++;
    o.size += f.size;
    peta.set(folder, o);
  }
  return [...peta.values()]
    .map(o => ({ ...o, sizeKB: kb(o.size) }))
    .sort((a, b) => b.size - a.size || a.folder.localeCompare(b.folder, 'ms'));
}

function ringkasanJenis(files) {
  const peta = new Map();
  for (const f of files) {
    const o = peta.get(f.ext) || { ext: f.ext, files: 0, size: 0 };
    o.files++;
    o.size += f.size;
    peta.set(f.ext, o);
  }
  return [...peta.values()]
    .map(o => ({ ...o, sizeKB: kb(o.size) }))
    .sort((a, b) => b.files - a.files || a.ext.localeCompare(b.ext));
}

function bacaApp() {
  try {
    const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'app.json'), 'utf8'));
    return {
      name: app?.app?.name || '',
      school: app?.app?.school || '',
      year: app?.app?.year || '',
      pages: Array.isArray(app?.pages) ? app.pages.length : 0,
      default: app?.default || '',
      cycles: Array.isArray(app?.cycles) ? app.cycles : []
    };
  } catch {
    return null;
  }
}

const tree = imbas(ROOT);
const files = tree ? ratakan(tree) : [];
const jumlahSaiz = files.reduce((n, f) => n + f.size, 0);
const terbaru = files.slice().sort((a, b) => String(b.mtime).localeCompare(String(a.mtime))).slice(0, 12);
const app = bacaApp();

const data = {
  schemaVersion: 1,
  app: 'TILIK 27',
  generatedAt: tarikh(new Date()),
  generatedAtLocal: tarikhTempatan(new Date()),
  generator: 'tools/manifest.js',
  root: '.',
  system: app,
  summary: {
    files: files.length,
    directories: (() => {
      let n = 0;
      const kira = node => { for (const c of node.children || []) { if (c.type === 'dir') { n++; kira(c); } } };
      if (tree) kira(tree);
      return n;
    })(),
    totalBytes: jumlahSaiz,
    totalKB: kb(jumlahSaiz),
    totalMB: Math.round(jumlahSaiz / 1024 / 1024 * 100) / 100,
    latestUpdate: terbaru[0]?.mtime || '',
    latestUpdateLocal: terbaru[0]?.mtimeLocal || ''
  },
  latestFiles: terbaru.map(f => ({ path: f.path, size: f.size, sizeKB: f.sizeKB, mtime: f.mtime, mtimeLocal: f.mtimeLocal })),
  byFolder: ringkasanFolder(files),
  byExtension: ringkasanJenis(files),
  files: files.slice().sort((a, b) => a.path.localeCompare(b.path, 'ms', { numeric: true })),
  tree
};

fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Manifes: ${files.length} fail, ${kb(jumlahSaiz)} KB → ${rel(OUT)}`);
console.log(`Kemas kini terbaru: ${data.summary.latestUpdateLocal}`);
