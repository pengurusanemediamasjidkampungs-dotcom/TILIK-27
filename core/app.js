import { openStore } from './store.js';
import { mount, get } from './components.js';
import { startClock } from './clock.js';
import { startTetapan } from './settings.js';
const j = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
const main = document.getElementById('main'), nav = document.getElementById('nav');
try {
  const cfg = await j('config/app.json'), ent = await j('config/entities.json');
  document.title = cfg.app.name;
  startClock();
  startTetapan();
  const store = await openStore('tilik', Object.keys(ent));
  const ctx = { cfg, ent, store, j };
  nav.innerHTML = cfg.pages.map(p => `<a href="#/${p.id}" data-id="${p.id}">${p.label}</a>`).join('');
  document.querySelectorAll('[data-text]').forEach(e => e.textContent = get(cfg, e.dataset.text));
  const go = async () => {
    const id = location.hash.slice(2) || cfg.default, p = cfg.pages.find(x => x.id === id) || cfg.pages[0];
    nav.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.id === p.id));
    try { main.innerHTML = await (await fetch(p.file, { cache: 'no-store' })).text(); await mount(main, ctx); }
    catch (e) { main.innerHTML = `<p class="err">Gagal memuat halaman ${p.id}: ${e.message}</p>`; }
    main.focus();
  };
  addEventListener('hashchange', go); window.tilikReload = go; go();
} catch (e) { main.innerHTML = `<p class="err">Gagal memulakan sistem: ${e.message}. Jalankan melalui run.bat, bukan membuka fail terus.</p>`; }
