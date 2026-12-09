// Pemilih tema boleh guna semula.
// Preset datang daripada config/themes.json melalui window.TILIK_TEMA.
// Tema adat disimpan pada peranti. Boleh dipasang inline (halaman Tetapan) atau dalam dialog.

import { esc } from './util.js';

let dialog = null;
let uid = 0;

function kad(t, aktif) {
  return `<div class="tema-sel${aktif ? ' aktif' : ''}${t.adat ? ' adat' : ''}">
    <button class="tema-kad" type="button" data-tema="${esc(t.id)}" aria-pressed="${aktif}" title="Guna tema ${esc(t.name)}">
      <span class="tema-swatch" aria-hidden="true"><i style="background:${esc(t.bg)}"></i><i style="background:${esc(t.panel)}"></i><i style="background:${esc(t.accent)}"></i></span>
      <span class="tema-nama"><b>${esc(t.name)}</b>${aktif ? '<span class="tema-tick" aria-hidden="true">✓</span>' : ''}</span>
      <small>${esc(t.note || '')}</small>
    </button>
    ${t.adat ? `<button class="tema-hapus" type="button" data-hapus="${esc(t.id)}" aria-label="Buang tema ${esc(t.name)}">×</button>` : ''}
  </div>`;
}

function panelHtml(id) {
  return `<div class="tema-inline">
    <button class="tema-auto" type="button" data-auto aria-pressed="false">
      <span class="tema-auto-ic" aria-hidden="true">◐</span>
      <span class="tema-auto-t"><b>Ikut sistem</b><small>Cerah pada siang, gelap pada malam.</small></span>
      <span class="tema-auto-tick" aria-hidden="true">✓</span>
    </button>
    <div class="tema-grid" data-senarai></div>
    <div class="tema-adat">
      <button class="btn ghost tema-buka-adat" type="button" data-buka-adat aria-expanded="false" aria-controls="${id}">＋ Tema sendiri</button>
      <form class="tema-form" id="${id}" data-form hidden>
        <label>Nama tema<input name="nama" maxlength="28" required autocomplete="off" placeholder="Contoh: Sekolahku"></label>
        <div class="tema-warna">
          <label>Latar<input type="color" name="bg" value="#fffdf8"></label>
          <label>Panel<input type="color" name="panel" value="#fffdf8"></label>
          <label>Aksen<input type="color" name="accent" value="#b4552d"></label>
        </div>
        <div class="tema-pratonton" data-pratonton aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="hint msg" data-msg role="status"></p>
        <button class="btn" type="submit">Tambah &amp; guna</button>
      </form>
    </div>
    <p class="hint tema-foot">Cetakan kekal hitam atas putih. Tema adat disimpan pada peranti ini.</p>
  </div>`;
}

export async function pasangTema(el) {
  const api = window.TILIK_TEMA;
  if (!api) {
    el.innerHTML = '<p class="err">Enjin tema tidak dimuatkan. Muat semula halaman.</p>';
    return null;
  }

  await api.sedia;
  if (typeof el._temaCleanup === 'function') el._temaCleanup();

  const id = `tema-form-${++uid}`;
  el.innerHTML = panelHtml(id);

  const senarai = el.querySelector('[data-senarai]');
  const autoBtn = el.querySelector('[data-auto]');
  const form = el.querySelector('[data-form]');
  const msg = el.querySelector('[data-msg]');
  const bukaAdat = el.querySelector('[data-buka-adat]');
  const pratonton = el.querySelector('[data-pratonton]');

  const render = () => {
    const aktif = api.aktif();
    const pref = api.preferens();
    senarai.innerHTML = api.semua().map(t => kad(t, t.id === aktif)).join('');
    autoBtn.setAttribute('aria-pressed', String(pref === 'auto'));
  };

  const warna = () => {
    pratonton.children[0].style.background = form.elements.bg.value;
    pratonton.children[1].style.background = form.elements.panel.value;
    pratonton.children[2].style.background = form.elements.accent.value;
  };

  const onTema = () => render();
  window.addEventListener('tilik:tema', onTema);
  el._temaCleanup = () => {
    window.removeEventListener('tilik:tema', onTema);
    el._temaCleanup = null;
  };

  senarai.addEventListener('click', e => {
    const hapus = e.target.closest('[data-hapus]');
    if (hapus) {
      const t = api.cari(hapus.dataset.hapus);
      if (t && confirm(`Buang tema "${t.name}"? Tema ini akan hilang dari peranti ini.`)) {
        api.buang(t.id);
        render();
      }
      return;
    }
    const btn = e.target.closest('[data-tema]');
    if (btn) { api.pakai(btn.dataset.tema); render(); }
  });

  autoBtn.addEventListener('click', () => { api.pakai('auto'); render(); });

  bukaAdat.addEventListener('click', () => {
    const on = form.hidden;
    form.hidden = !on;
    bukaAdat.setAttribute('aria-expanded', String(on));
    if (on) form.elements.nama.focus();
  });

  form.addEventListener('input', warna);
  form.addEventListener('submit', e => {
    e.preventDefault();
    try {
      const t = api.tambah({
        name: form.elements.nama.value,
        bg: form.elements.bg.value,
        panel: form.elements.panel.value,
        accent: form.elements.accent.value
      });
      msg.textContent = `Tema «${t.name}» ditambah dan digunakan.`;
      form.elements.nama.value = '';
      render();
    } catch (err) {
      msg.textContent = err.message || 'Tema tidak dapat ditambah.';
    }
  });

  warna();
  render();
  return api;
}

export async function bukaTetapan() {
  if (dialog) { dialog.close(); dialog = null; }
  dialog = document.createElement('dialog');
  dialog.className = 'tema-dialog';
  dialog.setAttribute('aria-labelledby', 'tajuk-tetapan');
  dialog.innerHTML = `<div class="tema-panel">
    <header class="tema-head">
      <div><p class="tema-eyebrow">Paparan</p><h2 id="tajuk-tetapan">Tema</h2><p class="hint">Pilih suasana. Disimpan pada peranti ini sahaja.</p></div>
      <button class="btn ghost sm" type="button" data-tutup>Tutup</button>
    </header>
    <div data-mount></div>
  </div>`;

  document.body.append(dialog);
  await pasangTema(dialog.querySelector('[data-mount]'));

  dialog.querySelector('[data-tutup]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog) { dialog.remove(); dialog = null; }
  });
  dialog.showModal();
}

export function startTetapan() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-buka-tema]');
    if (!btn) return;
    e.preventDefault();
    bukaTetapan();
  });
}
