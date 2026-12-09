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

// Ikon navigasi mengikut nama dalam config/app.json (pages[].icon).
const IKON = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  dot: '<circle cx="12" cy="12" r="4"/>'
};
const ikonSvg = nama => `<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IKON[nama] || IKON.dot}</svg>`;

try {
  const cfg = await j('config/app.json');
  const ent = await j('config/entities.json');
  const identiti = guna(cfg);
  cfg.app = { ...cfg.app, school: identiti.sekolah, shortName: identiti.sekolahPendek };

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

  // PWA: service worker membenarkan aplikasi dibuka offline dan dipasang pada telefon.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* diabaikan */ });
  }

  const store = await openStore('tilik', Object.keys(ent));
  const ctx = { cfg, ent, store, j };

  const primary = Array.isArray(cfg.nav?.primary) ? cfg.nav.primary : cfg.pages.map(p => p.id);
  const navPages = primary.map(id => cfg.pages.find(p => p.id === id)).filter(Boolean);
  nav.innerHTML = navPages.map(p => `<a href="#/${p.id}" data-id="${p.id}"><span class="nav-ikon">${ikonSvg(p.icon)}<span class="nav-badge" data-badge="${p.id}" hidden></span></span><span class="nav-label">${p.label}</span></a>`).join('');

  menuLinks.innerHTML = cfg.pages.map(p => `<a href="#/${p.id}" data-id="${p.id}">
    <span class="menu-ikon">${ikonSvg(p.icon)}</span>
    <span class="menu-txt"><b>${p.label}</b><small>${p.desc || ''}</small></span>
    <span class="menu-badge" data-badge-menu="${p.id}" hidden></span>
    <span class="menu-arrow" aria-hidden="true">→</span>
  </a>`).join('');

  // Badge kiraan daripada config (pages[].badge): entity + field + equals/not.
  const kemasBadge = async () => {
    for (const p of cfg.pages) {
      const spec = p.badge;
      if (!spec?.entity) continue;
      const els = document.querySelectorAll(`[data-badge="${p.id}"], [data-badge-menu="${p.id}"]`);
      if (!els.length) continue;
      let kira = 0;
      try {
        const rows = await store.all(spec.entity);
        kira = rows.filter(r => spec.equals !== undefined
          ? String(r[spec.field] ?? '') === String(spec.equals)
          : String(r[spec.field] ?? '') !== String(spec.not ?? '')).length;
      } catch { kira = 0; }
      els.forEach(el => {
        el.hidden = !kira;
        el.textContent = kira > 99 ? '99+' : String(kira);
      });
    }
  };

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
    await kemasBadge();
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
