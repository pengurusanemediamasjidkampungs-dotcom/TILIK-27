// Diagnostik chatbot: templat, masa dan draf.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profil = mkdtempSync(join(tmpdir(), 'tilik-diag-chat-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=9334', `--user-data-dir=${profil}`, 'about:blank'], { stdio: 'ignore' });
const tidur = ms => new Promise(r => setTimeout(r, ms));
try {
  let port = 9334;
  for (let i = 0; i < 50; i++) {
    try {
      const p = Number(readFileSync(join(profil, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
      if (p) { port = p; break; }
    } catch {}
    await tidur(200);
  }
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = list.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') console.log('EXCEPTION:', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled') console.log('CONSOLE', m.params.type + ':', m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    if (m.method === 'Log.entryAdded') console.log('LOG:', m.params.entry.level, m.params.entry.text, m.params.entry.url || '', m.params.entry.lineNumber || '');
  };
  const send = (method, params = {}) => new Promise(res => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  const evalx = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  const wait = async (expr, ms = 10000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      try { if (await evalx(expr)) return true; } catch {}
      await tidur(150);
    }
    return false;
  };
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8080/#/chat-bot' });
  console.log('loaded', await wait(`!!document.querySelector('.chat-shell')`));
  console.log('chips', await evalx(`[...document.querySelectorAll('.chat-chip')].map(b => b.textContent)`));
  console.log('welcome', await evalx(`document.querySelector('.chat-welcome')?.innerText`));

  // Klik menu waktu solat
  console.log('chip html', await evalx(`document.querySelector('.chat-chip')?.outerHTML`));
  console.log('chip count', await evalx(`document.querySelectorAll('[data-menu]').length`));
  console.log('clicked', await evalx(`(() => { const b = [...document.querySelectorAll('.chat-chip')].find(x => /Waktu solat/.test(x.textContent)); if (!b) return 'none'; b.click(); return b.dataset.menu; })()`));
  await tidur(1000);
  console.log('counts', await evalx(`({ msgs: document.querySelectorAll('.chat-msg').length, log: document.querySelector('[data-log]')?.innerHTML.slice(0,300), hist: localStorage.getItem('tilik.chatbot')?.slice(0,300) })`));
  await tidur(2000);
  console.log('log html', (await evalx(`document.querySelector('[data-log]')?.innerText`))?.slice(0, 800));
  console.log('history', (await evalx(`localStorage.getItem('tilik.chatbot')`))?.slice(0, 800));
  console.log('solat answer', (await evalx(`[...document.querySelectorAll('.chat-msg.bot .chat-bubble')].at(-1)?.innerText`))?.slice(0, 600));

  // Klik menu draf cadangan
  await evalx(`[...document.querySelectorAll('.chat-chip')].find(b => /Draf cadangan/.test(b.textContent))?.click(); true`);
  await wait(`document.querySelectorAll('.chat-msg.bot [data-draf-simpan]').length >= 1`);
  console.log('draf', (await evalx(`document.querySelector('.chat-msg.bot:has([data-draf-simpan]) .chat-bubble')?.innerText`))?.slice(0, 900));

  // Klik Guna dalam laporan
  await evalx(`document.querySelector('[data-draf-simpan]')?.click(); true`);
  await wait(`!!document.querySelector('dialog[open]')`);
  console.log('dialog', await evalx(`document.querySelector('dialog[open]')?.innerText`));
  console.log('stored', await evalx(`localStorage.getItem('tilik.draf.laporan')?.slice(0, 200)`));
  await evalx(`document.querySelector('dialog[open] button')?.click(); true`);
  await tidur(300);

  // Seed cerapan then open Cerapan page
  await evalx(`new Promise((res, rej) => {
    const r = indexedDB.open('tilik');
    r.onsuccess = () => {
      const db = r.result;
      const tx = db.transaction(['guru','cerapan'], 'readwrite');
      tx.objectStore('guru').put({ id: 'diag-guru', nama: 'Guru Diagnostik', panitia: 'Sains' });
      tx.objectStore('cerapan').put({ id: 'diag-cerapan', guru: 'Guru Diagnostik', kitaran: 'Cerapan 1', status: 'dirancang', tarikh: '' });
      tx.oncomplete = () => { db.close(); res(true); };
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  })`);
  await send('Page.navigate', { url: 'http://127.0.0.1:8080/#/cerapan' });
  console.log('cerapan loaded', await wait(`!!document.querySelector('#ct')`));
  console.log('draf button', await evalx(`!!document.querySelector('#ct-draf')`));
  await evalx(`document.querySelector('#ct-draf')?.click(); true`);
  console.log('textarea starts', await evalx(`document.querySelector('#ct')?.value.slice(0, 220)`));
  ws.close();
} finally {
  chrome.kill();
  await tidur(300);
  try { rmSync(profil, { recursive: true, force: true }); } catch {}
}
