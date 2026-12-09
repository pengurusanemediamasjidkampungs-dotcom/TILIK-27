import { openStore } from './store.js';
import { mount, get } from './components.js';
import { startClock } from './clock.js';
import { guna } from './identiti.js';
import { bacaAI, sediaAI, bacaStatusAI } from './ai.js';
import { bacaPilihan } from './pilihan.js';
import { simpanLaluan } from './laluan.js';

const j = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
const main = document.getElementById('main');
const nav = document.getElementById('nav');
const menuSheet = document.getElementById('menu-sheet');
const menuLinks = document.getElementById('menu-links');
const btnMenu = document.getElementById('btn-menu');

try {
  const cfg = await j('config/app.json');
  const ent = await j('config/entities.json');
  const identiti = guna(cfg);
  cfg.app = { ...cfg.app, school: identiti.sekolah, shortName: identiti.sekolahPendek };

  const mark = document.getElementById('brand-mark');
  if (mark) {
    mark.textContent = String(cfg.app.name || 'T').split(/\s+/).map(x => x[0]).join('').slice(0, 3).toUpperCase();
  }

  const brandLink = document.getElementById('brand-link');
  if (brandLink) brandLink.href = `#/${cfg.default}`;

  const fab = document.getElementById('fab-chat');
  const fabDot = document.getElementById('fab-dot');
  let halamanTanpaFab = false;
  let halamanSemasa = '';

  const kemasKiniFAB = () => {
    if (!fab) return;
    const pilihan = bacaPilihan();
    fab.hidden = !pilihan.fabChat || halamanTanpaFab;
    if (!fabDot) return;
    const ai = bacaAI();
    const status = bacaStatusAI();
    const aktif = sediaAI(ai) && status.ok === true;
    fabDot.hidden = !aktif;
    fab.classList.toggle('ai-aktif', aktif);
    fab.title = aktif ? 'Pembantu AI aktif' : 'Pembantu data';
  };
  kemasKiniFAB();

  startClock();

  const store = await openStore('tilik', Object.keys(ent));
  const ctx = { cfg, ent, store, j };

  const primary = Array.isArray(cfg.nav?.primary) ? cfg.nav.primary : cfg.pages.map(p => p.id);
  const navPages = primary.map(id => cfg.pages.find(p => p.id === id)).filter(Boolean);
  nav.innerHTML = navPages.map(p => `<a href="#/${p.id}" data-id="${p.id}">${p.label}</a>`).join('');

  menuLinks.innerHTML = cfg.pages.map((p, i) => `<a href="#/${p.id}" data-id="${p.id}">
    <span class="menu-no">${String(i + 1).padStart(2, '0')}</span>
    <span class="menu-txt"><b>${p.label}</b><small>${p.desc || ''}</small></span>
    <span class="menu-arrow" aria-hidden="true">→</span>
  </a>`).join('');

  const tutupMenu = () => { if (menuSheet?.open) menuSheet.close(); };
  if (btnMenu && menuSheet) {
    btnMenu.addEventListener('click', () => {
      if (menuSheet.open) { menuSheet.close(); return; }
      menuSheet.showModal();
      document.body.classList.add('menu-open');
      btnMenu.setAttribute('aria-expanded', 'true');
    });
    menuSheet.addEventListener('close', () => {
      document.body.classList.remove('menu-open');
      btnMenu.setAttribute('aria-expanded', 'false');
    });
    menuSheet.querySelector('[data-tutup-menu]')?.addEventListener('click', () => menuSheet.close());
    menuSheet.addEventListener('click', e => { if (e.target === menuSheet) menuSheet.close(); });
    menuLinks.addEventListener('click', e => { if (e.target.closest('a')) menuSheet.close(); });
  }

  document.querySelectorAll('[data-text]').forEach(e => e.textContent = get(cfg, e.dataset.text));

  window.addEventListener('tilik:identiti', e => {
    cfg.app.school = e.detail.sekolah;
    cfg.app.shortName = e.detail.sekolahPendek;
    guna(cfg);
  });

  window.addEventListener('tilik:ai', kemasKiniFAB);
  window.addEventListener('tilik:pilihan', kemasKiniFAB);
  window.addEventListener('storage', e => {
    if (e.key === 'tilik.ai' || e.key === 'tilik.ai.status' || e.key === 'tilik.pilihan') kemasKiniFAB();
  });

  const go = async () => {
    const id = location.hash.slice(2) || cfg.default;
    const p = cfg.pages.find(x => x.id === id) || cfg.pages[0];
    if (halamanSemasa && halamanSemasa !== p.id) simpanLaluan(halamanSemasa);
    halamanSemasa = p.id;
    ctx.page = p;
    halamanTanpaFab = p.fab === false;
    kemasKiniFAB();
    nav.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.id === p.id));
    menuLinks.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.id === p.id));
    document.title = `${p.label} · ${cfg.app.name} · ${cfg.app.school}`;
    try {
      main.innerHTML = await (await fetch(p.file, { cache: 'no-store' })).text();
      await mount(main, ctx);
    } catch (e) {
      main.innerHTML = `<p class="err">Gagal memuat halaman ${p.id}: ${e.message}</p>`;
    }
    tutupMenu();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  };

  addEventListener('hashchange', go);
  window.tilikReload = go;
  go();
} catch (e) {
  main.innerHTML = `<p class="err">Gagal memulakan sistem: ${e.message}. Jalankan melalui run.bat, bukan membuka fail terus.</p>`;
}
