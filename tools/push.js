/* push.js — push projek TILIK 27 ke GitHub atau remote git lain.
   Diadaptasi daripada AI-Workspace "git push one touch".
   Tiada pakej luar. Perlu Node.js 18+ dan Git.
   Token TIDAK disimpan dalam .git/config. */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);

function die(m) {
  console.error('\n[X] ' + m);
  process.exit(1);
}

/* ---------- 1. Baca .env ---------- */
function loadEnv() {
  const f = path.join(ROOT, '.env');
  if (!fs.existsSync(f)) {
    die('Fail .env tiada. Salin .env.example kepada .env dan isi butiran remote.');
  }
  const o = {};
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    const m = s.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    o[m[1]] = v;
  }
  return o;
}

const E = loadEnv();
const kosong = v => !v || /^ISI_/.test(v);

const adaToken = !kosong(E.GITHUB_TOKEN);
const adaRemote = !kosong(E.GIT_REMOTE);

if (!adaToken && !adaRemote) {
  die('Isi GIT_REMOTE (URL penuh) ATAU GITHUB_TOKEN + GITHUB_USER + GITHUB_REPO dalam .env');
}

/* ---------- 2. Tentukan remote ---------- */
let REMOTE, AUTH, TOKEN;

if (adaRemote) {
  REMOTE = E.GIT_REMOTE.trim();
} else {
  for (const k of ['GITHUB_USER', 'GITHUB_REPO']) {
    if (kosong(E[k])) die(`${k} belum diisi dalam .env`);
  }
  const strip = s => String(s).trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/^git@github\.com:/i, '')
    .replace(/\.git\/?$/i, '')
    .replace(/^\/+|\/+$/g, '');
  let u = strip(E.GITHUB_USER);
  let r = strip(E.GITHUB_REPO);
  if (r.includes('/')) {
    const p = r.split('/');
    u = p[0];
    r = p[1];
  } else if (u.includes('/')) {
    u = u.split('/')[0];
  }
  if (!/^[\w.-]+$/.test(u) || !/^[\w.-]+$/.test(r)) {
    die(`Nama pengguna/repo tidak sah: "${u}" / "${r}"`);
  }
  E.GITHUB_USER = u;
  E.GITHUB_REPO = r;
  TOKEN = E.GITHUB_TOKEN;
  REMOTE = `https://github.com/${u}/${r}.git`;
  AUTH = 'Authorization: Basic ' + Buffer.from('x-access-token:' + TOKEN).toString('base64');
}

const BRANCH = E.GIT_BRANCH || E.GITHUB_BRANCH || 'main';

/* ---------- 3. Pembantu git (token disorok daripada output) ---------- */
function mask(s) {
  let out = String(s);
  if (TOKEN) out = out.split(TOKEN).join('***');
  if (AUTH) out = out.split(AUTH.split(' ').pop()).join('***');
  return out;
}

function git(args, { auth = false, soft = false } = {}) {
  const a = auth && AUTH ? ['-c', 'http.extraheader=' + AUTH, ...args] : args;
  try {
    return execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    if (soft) return null;
    const err = mask((e.stderr || '') + (e.stdout || '') || e.message);
    const x = new Error(err);
    x.stderr = err;
    throw x;
  }
}

try {
  git(['--version']);
} catch {
  die('Git tidak dipasang. Muat turun di https://git-scm.com');
}

/* ---------- 4. Fail yang tidak boleh masuk repo ---------- */
// Data sebenar dan sandaran TIDAK boleh dihantar ke mana-mana pelayan luar.
const WAJIB_ABAI = ['.env', 'data/', 'backup/', 'sandaran/', '*.backup.json'];

let gi = fs.existsSync('.gitignore') ? fs.readFileSync('.gitignore', 'utf8') : '';
const sedia = new Set(gi.split(/\r?\n/).map(x => x.trim()));
const tambah = WAJIB_ABAI.filter(p => !sedia.has(p));
if (tambah.length) {
  gi += (gi && !gi.endsWith('\n') ? '\n' : '') + '# ditambah oleh push.js\n' + tambah.join('\n') + '\n';
  fs.writeFileSync('.gitignore', gi);
  console.log('🔒 .gitignore dikemas kini: ' + tambah.join(', '));
}

/* ---------- 5. Sediakan repo ---------- */
if (!fs.existsSync('.git')) {
  git(['init']);
  console.log('📁 Repo git dicipta');
}

git(['checkout', '-B', BRANCH], { soft: true });

if (!git(['rev-parse', '--verify', 'HEAD'], { soft: true })) {
  git(['symbolic-ref', 'HEAD', 'refs/heads/' + BRANCH], { soft: true });
}

if (E.GIT_NAME) git(['config', 'user.name', E.GIT_NAME]);
if (E.GIT_EMAIL) git(['config', 'user.email', E.GIT_EMAIL]);

if (!git(['config', 'user.name'], { soft: true }) || !git(['config', 'user.email'], { soft: true })) {
  die('Isi GIT_NAME dan GIT_EMAIL dalam .env, atau set git config user.name/user.email.');
}

git(['remote', 'remove', 'origin'], { soft: true });
git(['remote', 'add', 'origin', REMOTE]);

/* Buang fail terlarang daripada penjejakan jika ada */
for (const pattern of WAJIB_ABAI) {
  const tracked = git(['ls-files', '--', pattern], { soft: true });
  if (tracked) {
    const files = tracked.split('\n').filter(Boolean);
    if (files.length) {
      git(['rm', '--cached', '-q', '--', ...files], { soft: true });
      console.log(`[!] ${files.join(', ')} dibuang daripada penjejakan (fail asal kekal).`);
      console.log('    Jika pernah di-push, ia MASIH ada dalam sejarah remote.');
    }
  }
}

/* ---------- 6. Commit ---------- */
const msg = process.argv.slice(2).join(' ')
  || 'Kemas kini TILIK 27 ' + new Date().toLocaleString('sv-SE').slice(0, 16);

// Segarkan manifes supaya latest_system_file.json sentiasa sepadan dengan fail yang di-push.
try {
  console.log('🧾 Menjana latest_system_file.json…');
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'manifest.js')], { stdio: 'inherit' });
} catch (e) {
  console.warn('[!] Manifes gagal dijana: ' + e.message);
}

git(['add', '-A']);

const diff = git(['diff', '--cached', '--name-only']);
const hasHead = !!git(['rev-parse', '--verify', 'HEAD'], { soft: true });

if (diff) {
  console.log('📝 Fail berubah:\n   ' + diff.split('\n').join('\n   '));
  git(['commit', '-m', msg]);
  console.log('✅ Commit: ' + msg);
} else if (!hasHead) {
  die('Tiada fail untuk di-commit.');
} else {
  console.log('ℹ️  Tiada perubahan baharu untuk di-commit.');
}

/* ---------- 7. Push ---------- */
function push() {
  return git(['push', '-u', 'origin', BRANCH], { auth: adaToken });
}

try {
  push();
} catch (e) {
  if (/rejected|fetch first|non-fast-forward/i.test(e.stderr)) {
    console.log('↻ Remote ada commit lain — cuba tarik (rebase) dahulu…');
    try {
      git(['pull', '--rebase', 'origin', BRANCH], { auth: adaToken });
      push();
    } catch (e2) {
      die('Gagal selepas rebase:\n' + e2.stderr + '\nSelesaikan konflik secara manual.');
    }
  } else if (/401|403|Authentication|denied|not found|Repository not found/i.test(e.stderr)) {
    die('Pengesahan gagal atau repo tiada. Semak token (Contents: Read and write), nama pengguna & repo.\n' + e.stderr);
  } else {
    die(e.stderr);
  }
}

console.log('\n🚀 Berjaya push ke ' + REMOTE + ' (' + BRANCH + ')');
if (adaToken) console.log('🔗 https://github.com/' + E.GITHUB_USER + '/' + E.GITHUB_REPO);
