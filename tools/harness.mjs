// Harness UI TILIK 27 — dashboard, memo dan alat masa.
// Jalankan: node tools/harness.mjs
// Prasyarat: pelayan tempatan aktif (run.bat) di http://127.0.0.1:8080.
// Ujian menggunakan profil Chrome sementara, jadi data pengguna sebenar tidak disentuh.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.TILIK_URL || 'http://127.0.0.1:8080';
const PORT_DIMINTA = Number(process.env.CDP_PORT || 0);
const SOLAT = JSON.parse(readFileSync(new URL('../config/waktu-solat.json', import.meta.url), 'utf8'));
const CHATBOT = JSON.parse(readFileSync(new URL('../config/chatbot.json', import.meta.url), 'utf8'));
const CARIAN = JSON.parse(readFileSync(new URL('../config/carian.json', import.meta.url), 'utf8'));
const APP = JSON.parse(readFileSync(new URL('../config/app.json', import.meta.url), 'utf8'));
const CALON_CHROME = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);
const CHROME = CALON_CHROME.find(p => existsSync(p));
if (!CHROME) {
  console.error('Chrome/Edge tidak dijumpai. Tetapkan CHROME_PATH.');
  process.exit(2);
}

try {
  const r = await fetch(`${BASE}/config/app.json`);
  if (!r.ok) throw new Error(String(r.status));
} catch {
  console.error(`Pelayan tidak aktif di ${BASE}. Jalankan run.bat dahulu.`);
  process.exit(2);
}

const tidur = ms => new Promise(r => setTimeout(r, ms));
const profil = mkdtempSync(join(tmpdir(), 'tilik-harness-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  '--disable-extensions', '--mute-audio',
  `--remote-debugging-port=${PORT_DIMINTA}`, `--user-data-dir=${profil}`,
  '--window-size=900,1200', 'about:blank'
], { stdio: 'ignore' });

let ws;
let port = PORT_DIMINTA;
let id = 0;
const pending = new Map();
const ralat = [];
let lulus = 0, gagal = 0;

const lapor = (nama, ok, butiran = '') => {
  if (ok) lulus++; else gagal++;
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama}${butiran ? ` — ${butiran}` : ''}`);
};

const kadExpr = tajuk => `[...document.querySelectorAll('.memo')].find(a => a.querySelector('h3')?.textContent === ${JSON.stringify(tajuk)})`;

async function bacaPort() {
  if (port) return;
  const fail = join(profil, 'DevToolsActivePort');
  for (let i = 0; i < 60; i++) {
    try {
      const isi = readFileSync(fail, 'utf8').split(/\r?\n/)[0];
      const n = Number(isi);
      if (n) { port = n; return; }
    } catch { /* fail belum ditulis */ }
    await tidur(200);
  }
  throw new Error('Tidak dapat membaca port DevTools Chrome.');
}

async function sasaran() {
  await bacaPort();
  for (let i = 0; i < 60; i++) {
    try {
      const senarai = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = senarai.find(t => t.type === 'page');
      if (page) return page;
    } catch { /* belum sedia */ }
    await tidur(200);
  }
  throw new Error('Tidak dapat membuka Chrome DevTools.');
}

const hantar = (method, params = {}) => new Promise(res => {
  const n = ++id;
  pending.set(n, res);
  ws.send(JSON.stringify({ id: n, method, params }));
});

const nilai = async expr => {
  const r = await hantar('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};

async function tunggu(expr, masa = 12000) {
  const akhir = Date.now() + masa;
  while (Date.now() < akhir) {
    try { if (await nilai(expr)) return true; } catch { /* cuba lagi */ }
    await tidur(150);
  }
  return false;
}

const klik = sel => nilai(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
const taip = (sel, v) => nilai(`(() => {
  const e = document.querySelector(${JSON.stringify(sel)});
  if (!e) return false;
  e.value = ${JSON.stringify(v)};
  e.dispatchEvent(new Event('input', { bubbles: true }));
  e.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`);

const muatDashboard = async () => {
  await tunggu(`!!document.querySelector('[data-memo-add]') && !!document.querySelector('[data-sw-display]')`);
};

try {
  const t = await sasaran();
  ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      ralat.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      ralat.push(m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    }
  };

  await hantar('Runtime.enable');
  await hantar('Page.enable');
  await hantar('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await hantar('Page.navigate', { url: `${BASE}/#/dashboard` });

  lapor('Dashboard dimuat', await tunggu(`!!document.querySelector('[data-memo-add]') && !!document.querySelector('[data-sw-display]')`), '412px');
  lapor('Tiada skrol mendatar', await nilai(`document.documentElement.scrollWidth === innerWidth`));
  lapor('Kad waktu solat dimuat', await tunggu(`document.querySelectorAll('[data-c="waktu-solat"] .solat-waktu').length === ${SOLAT.waktu.length}`));
  lapor('Lima waktu daripada config', await nilai(`[...document.querySelectorAll('.solat-waktu span')].map(x => x.textContent).join('|')`) === SOLAT.waktu.map(w => w.label).join('|'));
  lapor('Tarikh solat dalam julat data', await nilai(`(() => {
    const i = document.querySelector('[data-solat-tarikh]');
    const awal = ${JSON.stringify(SOLAT.hari[0].tarikh)};
    const akhir = ${JSON.stringify(SOLAT.hari[SOLAT.hari.length - 1].tarikh)};
    return !!i && i.min === awal && i.max === akhir && i.value >= awal && i.value <= akhir;
  })()`));
  lapor('Sumber waktu solat dipaparkan', await nilai(`/Takwim Waktu Solat/.test(document.querySelector('.solat-nota')?.textContent || '')`));
  lapor('Kad KPI padat', await nilai(`(() => { const c = document.querySelector('.kpis .card'); return !!c && c.getBoundingClientRect().height <= 100; })()`), await nilai(`Math.round(document.querySelector('.kpis .card')?.getBoundingClientRect().height || 0) + 'px'`));
  const kataSekolah = String(APP.app.school || '').trim().split(/\s+/).filter(Boolean);
  const markJangka = kataSekolah.length > 1
    ? kataSekolah.map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : (kataSekolah[0] || 'T').slice(0, 2).toUpperCase();
  lapor('Monogram brand ikut sekolah', await nilai(`document.getElementById('brand-mark')?.textContent`) === markJangka, markJangka);
  lapor('FAB kompak dengan clearance bawah', await nilai(`(() => { const f = document.querySelector('#fab-chat'); const m = document.getElementById('main'); const r = f?.getBoundingClientRect(); return !!r && r.height >= 48 && r.height <= 56 && parseFloat(getComputedStyle(m).paddingBottom) >= 120; })()`));
  const labelNavJangka = APP.nav.primary.map(id => APP.pages.find(p => p.id === id)?.label).join('|');
  const labelNav = await nilai(`[...document.querySelectorAll('#nav a .nav-label')].map(x => x.textContent).join('|')`);
  const ikonNavOk = await nilai(`[...document.querySelectorAll('#nav a')].every(a => a.querySelector('svg.nav-svg'))`);
  lapor('Bar bawah berikon', labelNav === labelNavJangka && ikonNavOk, labelNav);
  lapor('Item bar bawah aktif jelas', await nilai(`(() => { const a = document.querySelector('#nav a[aria-current]'); return !!a && a.dataset.id === 'dashboard' && getComputedStyle(a.querySelector('.nav-label')).fontWeight === '800'; })()`));
  await klik('#btn-menu');
  lapor('Menu sheet berikon', await tunggu(`document.getElementById('menu-sheet')?.open === true`) && await nilai(`(() => { const a = [...document.querySelectorAll('#menu-links a')]; return a.length === ${APP.pages.length} && a.every(x => x.querySelector('.menu-ikon svg.nav-svg')); })()`));
  await klik('[data-tutup-menu]');
  await tunggu(`!document.getElementById('menu-sheet')?.open`);
  lapor('Hero tindakan seterusnya', await nilai(`(() => { const t = document.querySelector('.tindakan'); return !!t && /Tindakan seterusnya/.test(t.textContent) && !!t.querySelector('a.btn'); })()`));
  lapor('Papan analisis dimuat', await tunggu(`/Analisis cerapan/.test(document.querySelector('.papan')?.textContent || '')`));
  lapor('Jam navbar di tengah', await nilai(`(() => {
    const c = document.querySelector('.appbar-clock');
    if (!c) return false;
    const r = c.getBoundingClientRect();
    return Math.abs((r.left + r.width / 2) - innerWidth / 2) <= 1;
  })()`));

  const jamAwal = await nilai(`document.querySelector('.appbar-clock [data-jam-masa]').textContent`);
  await tidur(1100);
  lapor('Jam navbar berdetik', await nilai(`document.querySelector('.appbar-clock [data-jam-masa]').textContent`) !== jamAwal);

  const stempel = Date.now();
  const tajukAwal = `Ujian harness ${stempel}`;
  const tajukAkhir = `${tajukAwal} · ubah`;
  const esok = new Date();
  esok.setDate(esok.getDate() + 1);
  const besok = `${esok.getFullYear()}-${String(esok.getMonth() + 1).padStart(2, '0')}-${String(esok.getDate()).padStart(2, '0')}`;

  await klik('[data-memo-add]');
  lapor('Dialog memo dibuka', await tunggu(`!!document.querySelector('dialog[open] input[name="tajuk"]')`));
  await taip('dialog[open] input[name="tajuk"]', tajukAwal);
  await taip('dialog[open] input[name="tarikh"]', besok);
  await taip('dialog[open] textarea[name="butiran"]', 'Catatan ujian automatik.');
  await klik('dialog[open] button[value="ok"]');
  lapor('Memo disimpan', await tunggu(`${kadExpr(tajukAwal)} !== undefined`));

  const memoId = await nilai(`(${kadExpr(tajukAwal)})?.dataset.memoId || ''`);
  lapor('ID memo dijana', Boolean(memoId));
  lapor('Cap masa penciptaan dipaparkan', await nilai(`(() => {
    const a = ${kadExpr(tajukAwal)};
    return !!a && /Dicipta\\s+\\d{1,2}\\s+\\w+/.test(a.querySelector('.memo-meta')?.textContent || '');
  })()`));
  lapor('Tarikh sasaran dipaparkan', await nilai(`/Sasaran\\s+\\d{2}\\s+\\w+\\s+\\d{4}/.test((${kadExpr(tajukAwal)})?.querySelector('.memo-meta')?.textContent || '')`));

  // Ubah memo
  await nilai(`(${kadExpr(tajukAwal)})?.querySelector('[data-memo-edit]')?.click(); true`);
  await tunggu(`!!document.querySelector('dialog[open] input[name="tajuk"]')`);
  await taip('dialog[open] input[name="tajuk"]', tajukAkhir);
  await klik('dialog[open] button[value="ok"]');
  lapor('Memo boleh diubah', await tunggu(`${kadExpr(tajukAkhir)} !== undefined`));

  // Senarai semak gaya Keep
  lapor('Baris tambah item ringkas', await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    return !!a?.querySelector('[data-memo-item-open]') && !a?.querySelector('[data-memo-item-form]');
  })()`));
  await nilai(`(${kadExpr(tajukAkhir)})?.querySelector('[data-memo-item-open]')?.click(); true`);
  lapor('Borang item dibuka tanpa kotak besar', await tunggu(`!!(${kadExpr(tajukAkhir)})?.querySelector('[data-memo-item-form] input[name="teks"]')`));

  await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    const input = a?.querySelector('[data-memo-item-form] input[name="teks"]');
    if (!input) return false;
    input.value = 'Semak dokumen';
    a.querySelector('[data-memo-item-form]').requestSubmit();
    return true;
  })()`);
  lapor('Item semakan ditambah', await tunggu(`/Semak dokumen/.test((${kadExpr(tajukAkhir)})?.querySelector('.memo-items')?.textContent || '')`));
  lapor('Cap masa item dipaparkan', await nilai(`/Ditambah\\s+\\d{1,2}\\s+\\w+/.test((${kadExpr(tajukAkhir)})?.querySelector('.memo-stamp')?.textContent || '')`));

  await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    const input = a?.querySelector('[data-memo-item-form] input[name="teks"]');
    if (!input) return false;
    input.value = 'Cetak laporan';
    a.querySelector('[data-memo-item-form]').requestSubmit();
    return true;
  })()`);
  lapor('Item kedua ditambah', await tunggu(`/Cetak laporan/.test((${kadExpr(tajukAkhir)})?.querySelector('.memo-items')?.textContent || '')`));

  await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    const row = [...a.querySelectorAll('[data-memo-item-id]')].find(x => /Semak dokumen/.test(x.textContent));
    row?.querySelector('[data-memo-check]')?.click();
    return true;
  })()`);
  lapor('Item boleh ditanda selesai', await tunggu(`!!(${kadExpr(tajukAkhir)})?.querySelector('.memo-item.done')`), 'cap masa selesai');
  lapor('Kemajuan memo dikemas kini', await nilai(`/1\\/2 selesai/.test((${kadExpr(tajukAkhir)})?.querySelector('.memo-kemajuan')?.textContent || '')`));
  lapor('Item selesai turun ke bawah', await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    const rows = [...a.querySelectorAll('[data-memo-item-id]')];
    return rows.length === 2 && rows[rows.length - 1].classList.contains('done');
  })()`));
  lapor('Fokus kekal pada checkbox', await nilai(`document.activeElement?.matches('[data-memo-check]') === true`));

  await nilai(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    const row = [...a.querySelectorAll('[data-memo-item-id]')].find(x => /Cetak laporan/.test(x.textContent));
    row?.querySelector('[data-memo-check]')?.click();
    return true;
  })()`);
  lapor('Semua item selesai', await tunggu(`(() => {
    const a = ${kadExpr(tajukAkhir)};
    return !!a?.classList.contains('done') && /2\\/2 selesai/.test(a.querySelector('.memo-kemajuan')?.textContent || '');
  })()`));

  const simpanan = await nilai(`new Promise(res => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const q = db.transaction('memoItem').objectStore('memoItem').getAll();
      q.onsuccess = () => {
        const item = q.result.find(x => x.memoId === ${JSON.stringify(memoId)});
        res(item ? { selesai: item.selesai, dicipta: item.dicipta, selesaiPada: item.selesaiPada } : null);
        db.close();
      };
    };
  })`);
  lapor('Cap masa ISO disimpan dalam IndexedDB', Boolean(simpanan?.dicipta) && Boolean(simpanan?.selesaiPada) &&
    Number.isFinite(Date.parse(simpanan.dicipta)) && Number.isFinite(Date.parse(simpanan.selesaiPada)) && simpanan.selesai === true);

  await hantar('Page.reload');
  await muatDashboard();
  lapor('Memo kekal selepas muat semula', await nilai(`${kadExpr(tajukAkhir)} !== undefined`));
  lapor('Tanda selesai kekal', await nilai(`!!(${kadExpr(tajukAkhir)})?.querySelector('.memo-item.done [data-memo-check]:checked')`));

  await nilai(`window.confirm = () => true; true`);
  await nilai(`(${kadExpr(tajukAkhir)})?.querySelector('[data-memo-del]')?.click(); true`);
  lapor('Memo dipadam', await tunggu(`!(${kadExpr(tajukAkhir)})`));
  lapor('Item memo turut dipadam', await nilai(`new Promise(res => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const q = db.transaction('memoItem').objectStore('memoItem').getAll();
      q.onsuccess = () => { res(q.result.filter(x => x.memoId === ${JSON.stringify(memoId)}).length); db.close(); };
    };
  })`) === 0);

  // Jam randik
  lapor('Jam randik bermula dari sifar', await nilai(`document.querySelector('[data-sw-display]').textContent === '00:00:00'`));
  await klik('[data-sw-toggle]');
  await tidur(1300);
  lapor('Jam randik berdetik', await nilai(`document.querySelector('[data-sw-display]').textContent !== '00:00:00'`), await nilai(`document.querySelector('[data-sw-display]').textContent`));
  await hantar('Page.reload');
  await muatDashboard();
  await tidur(1200);
  lapor('Jam randik kekal selepas muat semula', await nilai(`document.querySelector('[data-sw-display]').textContent !== '00:00:00' && /Jeda/.test(document.querySelector('[data-sw-toggle]').textContent)`));
  await klik('[data-sw-toggle]');
  const swJeda = await nilai(`document.querySelector('[data-sw-display]').textContent`);
  await tidur(800);
  lapor('Jam randik boleh dijeda', await nilai(`document.querySelector('[data-sw-display]').textContent`) === swJeda, swJeda);
  await klik('[data-sw-reset]');
  lapor('Jam randik boleh direset', await nilai(`document.querySelector('[data-sw-display]').textContent === '00:00:00'`));

  // Kira detik — input custom
  await taip('[data-cd-form] input[name="jam"]', '1');
  await taip('[data-cd-form] input[name="minit"]', '2');
  await taip('[data-cd-form] input[name="saat"]', '3');
  await nilai(`document.querySelector('[data-cd-form]').requestSubmit()`);
  lapor('Input custom jam/minit/saat berfungsi', await nilai(`document.querySelector('[data-cd-display]').textContent === '01:02:03'`), '1j 2m 3s');

  // Kira detik — pratetap
  await klik('[data-cd-preset="5"]');
  lapor('Pratetap 5 minit berfungsi', await nilai(`document.querySelector('[data-cd-display]').textContent === '00:05:00'`));

  // Kira detik — 1 saat
  await taip('[data-cd-form] input[name="jam"]', '0');
  await taip('[data-cd-form] input[name="minit"]', '0');
  await taip('[data-cd-form] input[name="saat"]', '1');
  await nilai(`document.querySelector('[data-cd-form]').requestSubmit()`);
  lapor('Tempoh kira detik ditetapkan', await nilai(`document.querySelector('[data-cd-display]').textContent === '00:00:01'`), '1 saat');
  await klik('[data-cd-toggle]');
  lapor('Kira detik tamat', await tunggu(`document.querySelector('[data-cd-display]').textContent === '00:00:00' && /selesai/i.test(document.querySelector('[data-cd-status]').textContent)`, 5000), 'bunyi diuji secara manual');
  lapor('Status kira detik dikemas kini', await nilai(`/Kira detik selesai/.test(document.querySelector('[data-cd-status]').textContent)`));
  await klik('[data-cd-reset]');
  lapor('Kira detik boleh direset', await nilai(`document.querySelector('[data-cd-display]').textContent === '00:00:01'`));

  // Kira detik — kekal selepas muat semula
  await taip('[data-cd-form] input[name="minit"]', '0');
  await taip('[data-cd-form] input[name="saat"]', '10');
  await nilai(`document.querySelector('[data-cd-form]').requestSubmit()`);
  await klik('[data-cd-toggle]');
  await tidur(400);
  await hantar('Page.reload');
  await muatDashboard();
  await tidur(600);
  lapor('Kira detik kekal selepas muat semula', await nilai(`(() => {
    const t = document.querySelector('[data-cd-display]').textContent;
    return t !== '00:00:00' && t !== '00:00:10' && /Jeda/.test(document.querySelector('[data-cd-toggle]').textContent);
  })()`), await nilai(`document.querySelector('[data-cd-display]').textContent`));
  await klik('[data-cd-toggle]');
  await klik('[data-cd-reset]');

  // Susun atur sempit
  await hantar('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await tidur(500);
  lapor('360px tanpa skrol mendatar', await nilai(`document.documentElement.scrollWidth === innerWidth`));
  lapor('Label bar bawah muat pada 360px', await nilai(`[...document.querySelectorAll('#nav a')].every(a => a.scrollWidth <= a.clientWidth + 1)`));
  await hantar('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: true });
  await tidur(600);
  lapor('320px tanpa skrol mendatar', await nilai(`document.documentElement.scrollWidth === innerWidth`));
  lapor('Butang sentuh kekal 48px', await nilai(`(() => {
    const b = document.querySelector('[data-memo-add]');
    const r = b?.getBoundingClientRect();
    return !!r && r.height >= 48;
  })()`));
  lapor('Kepala memo tidak bertindih', await nilai(`(() => {
    const head = document.querySelector('.memo-head');
    const tajuk = head?.querySelector('h2');
    const butang = head?.querySelector('[data-memo-add]');
    if (!head || !tajuk || !butang) return false;
    const a = tajuk.getBoundingClientRect();
    const b = butang.getBoundingClientRect();
    const bertindih = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return !bertindih && b.width <= head.getBoundingClientRect().width + 1;
  })()`));

  // Waktu solat — kiraan detik dengan masa diuji (Date dimock dalam halaman ujian).
  const hariUji = SOLAT.hari[Math.floor(SOLAT.hari.length / 2)];
  const minitUji = SOLAT.waktu
    .map(w => {
      const m = /^(\d{2}):(\d{2})$/.exec(hariUji.waktu[w.key] || '');
      return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
    })
    .filter(Number.isFinite)
    .sort((a, b) => a - b)[2] - 1;
  const jamUji = String(Math.floor(minitUji / 60)).padStart(2, '0');
  const minitUjiTeks = String(minitUji % 60).padStart(2, '0');
  const sekarangUji = new Date(`${hariUji.tarikh}T${jamUji}:${minitUjiTeks}:00+08:00`);
  const jangka = SOLAT.waktu.find(w => new Date(`${hariUji.tarikh}T${hariUji.waktu[w.key]}:00+08:00`) > sekarangUji);
  const mock = `(() => {
    const Asal = Date;
    const offset = ${sekarangUji.getTime()} - Asal.now();
    class Palsu extends Asal {
      constructor(...a) { if (a.length === 0) super(Asal.now() + offset); else super(...a); }
      static now() { return Asal.now() + offset; }
    }
    window.Date = Palsu;
  })();`;

  await hantar('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  const mockRes = await hantar('Page.addScriptToEvaluateOnNewDocument', { source: mock });
  const mockId = mockRes.result?.identifier;
  await hantar('Page.reload');
  lapor('Waktu solat live dimuat', await tunggu(`!!document.querySelector('.solat-next [data-solat-baki]')`));
  const solatInfo = await nilai(`(() => {
    const next = document.querySelector('.solat-next');
    const sel = document.querySelector('.solat-waktu.next');
    return {
      tarikh: document.querySelector('[data-solat-tarikh]')?.value,
      label: next?.querySelector('.solat-next-main b')?.textContent || '',
      sel: sel?.querySelector('span')?.textContent || '',
      bilangan: document.querySelectorAll('.solat-waktu.next').length,
      baki: next?.querySelector('[data-solat-baki]')?.textContent || ''
    };
  })()`);
  lapor('Tarikh lalai ialah hari ini', solatInfo.tarikh === hariUji.tarikh, `${solatInfo.tarikh} vs ${hariUji.tarikh}`);
  lapor('Waktu seterusnya di-highlight', Boolean(jangka) && solatInfo.label === jangka.label && solatInfo.sel === jangka.label && solatInfo.bilangan === 1, solatInfo.label);
  lapor('Kiraan detik solat dipaparkan', /^\d{2}:\d{2}:\d{2}$/.test(solatInfo.baki), solatInfo.baki);
  const detik = t => String(t).split(':').reduce((a, v) => a * 60 + Number(v), 0);
  await tidur(1400);
  const bakiKedua = await nilai(`document.querySelector('[data-solat-baki]')?.textContent || ''`);
  lapor('Kiraan detik solat berjalan', detik(bakiKedua) < detik(solatInfo.baki) && detik(bakiKedua) > 0, bakiKedua);

  // Chatbot — konteks penuh, menu config, templat dan draf laporan
  await hantar('Page.removeScriptToEvaluateOnNewDocument', { identifier: mockId });
  await nilai(`localStorage.removeItem('tilik.chatbot'); localStorage.removeItem('tilik.draf.laporan'); true`);
  await hantar('Page.navigate', { url: `${BASE}/?chatbot=1#/chat-bot` });
  lapor('Chatbot dimuat', await tunggu(`!!document.querySelector('.chat-shell')`));
  lapor('Ruang chat kosong padat', await nilai(`(() => { const s = document.querySelector('.chat-shell')?.getBoundingClientRect(); const l = document.querySelector('.chat-log')?.getBoundingClientRect(); return !!s && !!l && s.height < 650 && l.height < 280; })()`), await nilai(`Math.round(document.querySelector('.chat-shell')?.getBoundingClientRect().height || 0) + 'px'`));
  lapor('Menu shortcut daripada config', await nilai(`[...document.querySelectorAll('.chat-chip')].map(b => b.textContent).join('|')`) === CHATBOT.menu.map(m => m.label).join('|'));
  lapor('Menu templat ditanda', await nilai(`[...document.querySelectorAll('.chat-chip.draf')].map(b => b.textContent).join('|')`) === CHATBOT.menu.filter(m => m.template || m.teks).map(m => m.label).join('|'));

  await nilai(`[...document.querySelectorAll('.chat-chip')].find(b => b.textContent === ${JSON.stringify(CHATBOT.menu.find(m => m.prompt === 'Waktu solat hari ini').label)})?.click(); true`);
  lapor('Chatbot jawab waktu solat', await tunggu(`/Data tersedia|Waktu solat/.test([...document.querySelectorAll('.chat-msg.bot .chat-bubble')].at(-1)?.textContent || '')`));
  lapor('Chatbot baca julat data solat', await nilai(`/1 Januari 2027/.test([...document.querySelectorAll('.chat-msg.bot .chat-bubble')].at(-1)?.textContent || '')`));

  await nilai(`[...document.querySelectorAll('.chat-chip')].find(b => b.textContent === ${JSON.stringify(CHATBOT.menu.find(m => m.template === 'draf-cadangan').label)})?.click(); true`);
  lapor('Draf cadangan dijana', await tunggu(`!!document.querySelector('[data-draf-simpan]')`));
  lapor('Draf guna identiti config', await nilai(`(() => {
    const t = (document.querySelector('.chat-msg.bot:has([data-draf-simpan]) .chat-bubble')?.innerText || '').replace(/\\s+/g, ' ');
    return t.includes(${JSON.stringify(APP.app.school)}) && /CADANGAN PENAMBAHBAIKAN/.test(t);
  })()`));
  lapor('Draf guna analisis sebenar', await nilai(`/Cerapan selesai: \\d+ daripada \\d+/.test(document.querySelector('.chat-msg.bot:has([data-draf-simpan]) .chat-bubble')?.innerText || '')`));
  lapor('Draf guna waktu solat config', await nilai(`/Waktu solat|Tiada data untuk/.test(document.querySelector('.chat-msg.bot:has([data-draf-simpan]) .chat-bubble')?.innerText || '')`));

  await nilai(`document.querySelector('[data-draf-simpan]')?.click(); true`);
  lapor('Draf disimpan ke peranti', await tunggu(`!!JSON.parse(localStorage.getItem('tilik.draf.laporan') || 'null')?.teks`));
  await nilai(`document.querySelector('dialog[open] button')?.click(); true`);
  await tidur(250);

  // Draf chatbot boleh dimasukkan ke medan Catatan dan cadangan pada Cerapan.
  await nilai(`new Promise((res, rej) => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(['guru', 'cerapan'], 'readwrite');
      tx.objectStore('guru').put({ id: 'harness-guru', nama: 'Guru Harness', panitia: 'Sains' });
      tx.objectStore('cerapan').put({ id: 'harness-cerapan', guru: 'Guru Harness', kitaran: ${JSON.stringify(APP.cycles[0])}, status: 'dirancang', tarikh: '' });
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  })`);
  await hantar('Page.navigate', { url: `${BASE}/#/cerapan` });
  lapor('Borang cerapan dimuat', await tunggu(`!!document.querySelector('#ct')`));
  lapor('Rubrik dipaparkan pada item', await nilai(`(() => { const h = document.querySelector('#form .item .hint'); return !!h && h.textContent.includes('Tiada perancangan'); })()`));
  lapor('Butang guna draf dipaparkan', await nilai(`!!document.querySelector('#ct-draf')`));
  await nilai(`document.querySelector('#ct-draf')?.click(); true`);
  lapor('Draf masuk ke medan catatan', await nilai(`(() => {
    const t = (document.querySelector('#ct')?.value || '').replace(/\\s+/g, ' ');
    return t.includes(${JSON.stringify(APP.app.school)}) && /CADANGAN PENAMBAHBAIKAN/.test(t);
  })()`));
  await nilai(`window.confirm = () => true; document.querySelector('#ct-draf-padam')?.click(); true`);
  lapor('Draf boleh dipadam', await nilai(`localStorage.getItem('tilik.draf.laporan') === null && !document.querySelector('#ct-draf')`));

  // Carian global — seed data khusus, kemudian kembali ke chatbot.
  await nilai(`new Promise((res, rej) => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(['guru', 'pencerap', 'cerapan', 'memo', 'memoItem', 'aduan'], 'readwrite');
      tx.objectStore('guru').put({ id: 'harness-cari-guru', nama: 'Ahmad Zulkarnain', panitia: 'Sains', jawatan: 'Guru Kanan' });
      tx.objectStore('pencerap').put({ id: 'harness-cari-pencerap', nama: 'Puan Rohana', jawatan: 'Pengetua' });
      tx.objectStore('cerapan').put({ id: 'harness-cari-cerapan', guru: 'Ahmad Zulkarnain', pencerap: 'Puan Rohana', kitaran: ${JSON.stringify(APP.cycles[0])}, tarikh: '2027-02-14', status: 'dirancang' });
      tx.objectStore('memo').put({ id: 'harness-cari-memo', tajuk: 'Semak jawatankuasa Sains', tarikh: '2027-02-20', butiran: 'Bincang jadual cerapan Sains.' });
      tx.objectStore('memoItem').put({ id: 'harness-cari-item', memoId: 'harness-cari-memo', teks: 'Semak borang Sains baharu', selesai: '' });
      tx.objectStore('aduan').put({ id: 'harness-cari-aduan', tajuk: 'Butang simpan Sains rosak', jenis: 'Bug', status: 'Baru', halaman: 'Cerapan', butiran: 'Butang tidak berfungsi pada skrin kecil.' });
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  })`);

  const kiraJawapan = async kata => {
    await hantar('Page.navigate', { url: `${BASE}/?carian=${encodeURIComponent(kata)}#/chat-bot` });
    await tunggu(`!!document.querySelector('.chat-shell')`);
    await nilai(`(() => {
      const e = document.querySelector('textarea[name="soalan"]');
      if (!e) return false;
      e.value = ${JSON.stringify(kata)};
      e.closest('form').requestSubmit();
      return true;
    })()`);
    await tunggu(`/Hasil carian|Tiada rekod sepadan/.test([...document.querySelectorAll('.chat-msg.bot .chat-bubble')].at(-1)?.textContent || '')`, 12000);
    return await nilai(`[...document.querySelectorAll('.chat-msg.bot .chat-bubble')].at(-1)?.textContent || ''`);
  };

  await hantar('Page.navigate', { url: `${BASE}/?cari-menu=1#/chat-bot` });
  await tunggu(`!!document.querySelector('.chat-shell')`);
  lapor('Menu cari data daripada config', (await nilai(`[...document.querySelectorAll('.chat-chip')].map(b => b.textContent)`))?.includes('Cari data'));
  const jawapanCari = await kiraJawapan('Cari Sains');
  lapor('Carian kata kunci jumps rekod', /Hasil carian/.test(jawapanCari) && /Sains/.test(jawapanCari), jawapanCari.slice(0, 80).replace(/\s+/g, ' '));
  lapor('Carian pautan halaman', await nilai(`[...document.querySelectorAll('.chat-msg.bot a.btn')].map(a => a.href).join('|')`).then(v => String(v).includes('#/data') || String(v).includes('#/dashboard')));

  const jawapanMemo = await kiraJawapan('Cari semak borang');
  lapor('Carian item memo ikut induk', /Item semakan/.test(jawapanMemo) && /Semak jawatankuasa/.test(jawapanMemo), jawapanMemo.slice(0, 100).replace(/\s+/g, ' '));

  const jawapanGuru = await kiraJawapan('Zulkarnain');
  lapor('Carian nama guru', /Guru:.*Ahmad Zulkarnain/.test(jawapanGuru.replace(/\s+/g, ' ')), jawapanGuru.slice(0, 100).replace(/\s+/g, ' '));

  const jawapanKosong = await kiraJawapan('cari qwertyxyz');
  lapor('Carian tiada hasil', /Tiada rekod sepadan/.test(jawapanKosong));
  lapor('Konfigurasi carian lengkap', Object.keys(CARIAN.entiti || {}).length >= 6);

  // Format mesej panjang — markdown selamat dipapar tanpa simbol bersepah.
  await nilai(`(() => {
    const bt = String.fromCharCode(96);
    const teks = ['# Tajuk Ujian', '', 'Ini **tebal** dan *condong* dan ' + bt + 'kod.' + bt + '.', '', '- satu', '- dua **bold**', '', '| Nama | Skor |', '| --- | --- |', '| Ahmad | 90 |', '', '<script>alert(1)</script>', '', 'Pautan [Portal](https://example.com)', '', bt + bt + bt, 'const purata = skor.reduce((a, b) => a + b, 0) / skor.length;', bt + bt + bt].join('\\n');
    localStorage.setItem('tilik.chatbot', JSON.stringify([{ role: 'assistant', text: teks, masa: '10:00', nota: '', jenis: '', pautan: [] }]));
    return true;
  })()`);
  await hantar('Page.navigate', { url: `${BASE}/?format=1#/chat-bot` });
  await tunggu(`!!document.querySelector('.chat-bubble strong')`);
  lapor('Markdown bold/italic/kod dipaparkan', await nilai(`(() => { const b = document.querySelector('.chat-msg.bot .chat-bubble'); return !!b && (b.querySelector('strong')?.textContent || '').includes('tebal') && (b.querySelector('em')?.textContent || '').includes('condong') && (b.querySelector('code')?.textContent || '').includes('kod'); })()`));
  lapor('Markdown tajuk/senarai/jadual dipaparkan', await nilai(`(() => { const b = document.querySelector('.chat-msg.bot .chat-bubble'); return !!b && !!b.querySelector('.chat-md-h') && !!b.querySelector('ul.chat-md-list li') && !!b.querySelector('table.chat-md-table td'); })()`));
  lapor('Pautan markdown dipaparkan', await nilai(`!!document.querySelector('.chat-msg.bot .chat-bubble a[href="https://example.com"]')`));
  lapor('HTML berbahaya kekal teks', await nilai(`(() => { const b = document.querySelector('.chat-msg.bot .chat-bubble'); return !!b && !b.querySelector('script') && !b.textContent.includes('**tebal**'); })()`));
  lapor('Buih panjang tidak melimpah', await nilai(`(() => { const b = document.querySelector('.chat-msg.bot .chat-bubble'); const s = document.querySelector('.chat-shell'); if (!b || !s) return false; const br = b.getBoundingClientRect(); const sr = s.getBoundingClientRect(); return br.right <= sr.right + 1 && document.documentElement.scrollWidth <= innerWidth; })()`));
  lapor('Badge bar bawah dikemas kini', await nilai(`(() => { const c = document.querySelector('[data-badge="cerapan"]'); const a = document.querySelector('[data-badge-menu="aduan"]'); return !!c && !c.hidden && Number(c.textContent) >= 1 && !!a && !a.hidden && a.textContent === '1'; })()`), await nilai(`(document.querySelector('[data-badge="cerapan"]')?.textContent || '') + '/' + (document.querySelector('[data-badge-menu="aduan"]')?.textContent || '')`));

  // Papan analisis guna data sebenar yang di-seed.
  await hantar('Page.navigate', { url: `${BASE}/?analisis=1#/dashboard` });
  await tunggu(`!!document.querySelector('.papan .analisis-baris')`);
  lapor('Papan analisis guna data sebenar', await nilai(`(() => { const p = document.querySelector('.papan'); const t = document.querySelector('.tindakan'); return !!p && p.textContent.includes('Sains') && p.textContent.includes(${JSON.stringify(APP.cycles[0])}) && !!t?.querySelector('a.btn'); })()`));

  // Eksport Word laporan.
  await nilai(`new Promise((res, rej) => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(['cerapan'], 'readwrite');
      tx.objectStore('cerapan').put({ id: 'harness-word', guru: 'Ahmad Zulkarnain', pencerap: 'Puan Rohana', kitaran: ${JSON.stringify(APP.cycles[0])}, tarikh: '2027-02-14', status: 'selesai', peratus: 88, band: 'Baik', catatan: 'Pengajaran baik.' });
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  })`);
  await hantar('Page.navigate', { url: `${BASE}/#/laporan` });
  await tunggu(`!!document.querySelector('[data-act="word"]')`);
  lapor('Eksport Word tersedia', await nilai(`!!document.querySelector('[data-word]') && !!document.querySelector('[data-act="word"]')`));
  await nilai(`document.querySelector('[data-act="word"]')?.click(); true`);
  await tidur(450);

  // Status sandaran, padam lembut ke tong, dan pulihkan.
  await nilai(`new Promise((res, rej) => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(['guru'], 'readwrite');
      tx.objectStore('guru').put({ id: 'harness-buang', nama: 'Guru Buang', panitia: 'Sains' });
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  })`);
  await hantar('Page.navigate', { url: `${BASE}/#/data` });
  await tunggu(`!!document.querySelector('.sandaran-status')`);
  lapor('Status sandaran dipaparkan', await nilai(`/Belum ada sandaran|Sandaran terakhir/.test(document.querySelector('.sandaran-status')?.textContent || '')`));
  await nilai(`window.confirm = () => true; [...document.querySelectorAll('[data-entity="guru"] [data-act="del"]')].find(b => b.closest('tr')?.textContent.includes('Guru Buang'))?.click(); true`);
  lapor('Padam lembut ke tong kitar semula', await tunggu(`(() => { const guru = document.querySelector('[data-entity="guru"]')?.textContent || ''; const tong = [...document.querySelectorAll('[data-c="tong"] li')].map(x => x.textContent).join(' '); return !guru.includes('Guru Buang') && tong.includes('Guru Buang'); })()`));
  await nilai(`[...document.querySelectorAll('[data-c="tong"] li')].find(x => x.textContent.includes('Guru Buang'))?.querySelector('[data-tong-pulih]')?.click(); true`);
  lapor('Tong boleh dipulihkan', await tunggu(`/Guru Buang/.test(document.querySelector('[data-entity="guru"]')?.textContent || '')`));
  await nilai(`document.querySelector('[data-c="backup"] [data-act="out"]')?.click(); true`);
  await tidur(450);
  lapor('Sandaran direkodkan cap masanya', await nilai(`!!localStorage.getItem('tilik.sandaran.terakhir') && /Sandaran terakhir/.test(document.querySelector('.sandaran-status')?.textContent || '')`));
  lapor('Import CSV berfungsi', await nilai(`(async () => {
    const mod = await import('./core/import.js');
    const ent = await (await fetch('config/entities.json', { cache: 'no-store' })).json();
    const fields = ent.guru.fields.filter(f => f.type !== 'foto');
    const rows = await mod.bacaFail(new File(['Nama;Panitia;Jawatan\\nGuru Import;Sains;Guru\\n'], 'guru.csv'));
    const { map, data } = mod.susunBaris(rows, fields);
    const hasil = mod.gabungRekod([], data, map, fields);
    return hasil.tambah.length === 1 && hasil.tambah[0].nama === 'Guru Import' && hasil.tambah[0].panitia === 'Sains';
  })()`));
  lapor('Sandaran dan pulih bergabung', await nilai(`(async () => {
    const ent = await (await fetch('config/entities.json', { cache: 'no-store' })).json();
    const mod = await import('./core/store.js');
    const api = await mod.openStore('tilik', Object.keys(ent));
    const rec = { id: 'harness-sandaran', nama: 'Guru Sandaran', panitia: 'Sains' };
    await api.put('guru', { ...rec }, { tanpaLog: true });
    const dump = await api.dump();
    await api.put('guru', { ...rec, dipadamPada: new Date().toISOString() }, { tanpaLog: true });
    const sebelum = await api.all('guru');
    await api.load(dump);
    const selepas = await api.all('guru');
    return Array.isArray(dump.guru) && !sebelum.some(g => g.id === 'harness-sandaran') && selepas.some(g => g.id === 'harness-sandaran');
  })()`));
  lapor('Log aktiviti direkodkan', await nilai(`new Promise(res => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('audit')) { db.close(); res(false); return; }
      const q = db.transaction('audit').objectStore('audit').getAll();
      q.onsuccess = () => { db.close(); res(q.result.length > 0); };
      q.onerror = () => { db.close(); res(false); };
    };
    r.onerror = () => res(false);
  })`));
  lapor('Manifes PWA tersedia', await nilai(`fetch('manifest.webmanifest').then(r => r.json()).then(j => !!j.name && Array.isArray(j.icons) && j.icons.length >= 2).catch(() => false)`));
  lapor('Service worker berdaftar', await tunggu(`navigator.serviceWorker.getRegistrations().then(r => r.length > 0).catch(() => false)`, 10000));

  lapor('Tiada ralat konsol', ralat.length === 0, ralat.slice(0, 3).join(' | '));

  console.log(`\nRingkasan: ${lulus} lulus, ${gagal} gagal.`);
  if (gagal) process.exitCode = 1;
} catch (e) {
  console.error('\nHARNESS GAGAL:', e.message);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* sudah tutup */ }
  chrome.kill();
  await tidur(400);
  try { rmSync(profil, { recursive: true, force: true }); } catch { /* fail sementara */ }
  process.exit();
}
