// Diagnostik ringkas: buka dashboard dan cetak ralat konsol.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profil = mkdtempSync(join(tmpdir(), 'tilik-diag-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=9333', `--user-data-dir=${profil}`, 'about:blank'], { stdio: 'ignore' });
const tidur = ms => new Promise(r => setTimeout(r, ms));
try {
  let port = 9333;
  for (let i = 0; i < 50; i++) {
    try {
      const p = Number(readFileSync(join(profil, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
      if (p) { port = p; break; }
    } catch {}
    await tidur(200);
  }
  console.log('using port', port);
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  console.log('port', port, list.length);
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
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:8080/#/dashboard' });
  await tidur(4000);
  const r = await send('Runtime.evaluate', { expression: `({ html: document.querySelector('main')?.innerHTML.slice(0,500), body: document.body.innerText.slice(0,500) })`, returnByValue: true });
  console.log(r.result?.result?.value);
  ws.close();
} finally {
  chrome.kill();
  await tidur(300);
  try { rmSync(profil, { recursive: true, force: true }); } catch {}
}
