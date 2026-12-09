// Halaman Tetapan: identiti sekolah, logo, tema, foto guru, AI dan sumber data.
// Semua nilai datang daripada config/, localStorage identiti dan IndexedDB.
// Tiada senarai guru, nama sekolah atau angka contoh dalam fail ini.

import { esc, inisial, formatCap } from './util.js';
import { baca, simpan, setSemula } from './identiti.js';
import { bacaLogo, bacaFoto } from './imej.js';
import { bacaAI, simpanAI, sediaAI, bacaStatusAI, ujiAI } from './ai.js';
import { ringkasanSumber } from './sumber.js';
import { pasangTema } from './settings.js';
import { bacaPilihan, simpanPilihan } from './pilihan.js';

const setMsg = (el, teks, jenis = '') => {
  el.textContent = teks;
  el.className = `hint msg ${jenis}`.trim();
};

export async function setting(el, ctx) {
  const { cfg, store } = ctx;
  let ident = baca(cfg);
  let ai = bacaAI();

  let aiCfg = {};
  try { aiCfg = await ctx.j('config/ai.json'); } catch { aiCfg = {}; }

  el.innerHTML = `<div class="set-grid">
    <section class="card set-card">
      <div class="set-head">
        <div><p class="eyebrow">Identiti</p><h2>Sekolah</h2></div>
        <span class="badge" data-identiti-status>${ident.updatedAt ? 'Disimpan pada peranti' : 'Daripada config/app.json'}</span>
      </div>
      <p class="hint">Nama ini digunakan pada appbar, laporan dan chatbot. Nilai lalai datang daripada <code>config/app.json</code>.</p>
      <form data-form-identiti>
        <div class="set-fields">
          <label>Nama sekolah<input name="sekolah" maxlength="80" required value="${esc(ident.sekolah)}"></label>
          <label>Nama pendek<input name="sekolahPendek" maxlength="40" value="${esc(ident.sekolahPendek)}"></label>
          <label>Kod sekolah<input name="kod" maxlength="30" value="${esc(ident.kod)}"></label>
          <label>Telefon<input name="telefon" type="tel" maxlength="40" value="${esc(ident.telefon)}"></label>
          <label>E-mel<input name="emel" type="email" maxlength="120" value="${esc(ident.emel)}"></label>
          <label class="set-wide-field">Alamat<textarea name="alamat" rows="2" maxlength="200">${esc(ident.alamat)}</textarea></label>
        </div>
        <p class="hint msg" data-msg-identiti role="status"></p>
        <div class="row">
          <button class="btn" type="submit">Simpan identiti</button>
          <button class="btn ghost" type="button" data-reset-identiti>Set semula</button>
        </div>
      </form>
    </section>

    <section class="card set-card">
      <div class="set-head">
        <div><p class="eyebrow">Jenama</p><h2>Logo sekolah</h2></div>
        <span class="badge" data-logo-status>${ident.logo ? 'Ada logo' : 'Belum ada'}</span>
      </div>
      <p class="hint">PNG, JPG atau WebP. Sistem kecilkan kepada 400px sebelum simpan. Tiada muat naik ke pelayan.</p>
      <div class="set-logo">
        <div class="set-logo-preview" data-logo-preview></div>
        <div class="set-logo-act">
          <label class="btn ghost">Muat naik logo<input type="file" accept="image/png,image/jpeg,image/webp" data-logo-input hidden></label>
          <button class="btn ghost" type="button" data-logo-buang>Buang logo</button>
        </div>
      </div>
      <p class="hint msg" data-msg-logo role="status"></p>
    </section>

    <section class="card set-card set-wide">
      <div class="set-head">
        <div><p class="eyebrow">Paparan</p><h2>Tema</h2></div>
        <span class="badge" data-tema-status>Tema</span>
      </div>
      <p class="hint">Pilih tema untuk peranti ini. Cetakan kekal hitam atas putih.</p>
      <div data-tema-mount></div>
    </section>

    <section class="card set-card set-wide">
      <div class="set-head">
        <div><p class="eyebrow">Navigasi</p><h2>Butang terapung</h2></div>
        <span class="badge" data-fab-status>—</span>
      </div>
      <p class="hint">Butang Pembantu terapung berada di lapisan paling hadapan dan menggunakan logo sekolah. Ia tidak dipaparkan pada halaman chatbot.</p>
      <label class="pilihan"><input type="checkbox" data-fab-chat> Paparkan butang terapung Pembantu</label>
      <p class="hint msg" data-msg-fab role="status"></p>
    </section>

    <section class="card set-card set-wide">
      <div class="set-head">
        <div><p class="eyebrow">Guru</p><h2>Foto guru</h2></div>
        <span class="badge" data-foto-kira>—</span>
      </div>
      <p class="hint">Foto dikecilkan kepada 256px dan disimpan dalam IndexedDB. Tiada muat naik ke pelayan.</p>
      <label class="set-cari">Cari guru<input type="search" data-foto-cari placeholder="Nama atau panitia"></label>
      <div class="foto-grid" data-foto-grid></div>
      <p class="hint msg" data-msg-foto role="status"></p>
    </section>

    <section class="card set-card set-wide">
      <div class="set-head">
        <div><p class="eyebrow">Pilihan</p><h2>${esc(aiCfg.title || 'Pembantu AI')}</h2></div>
        <span class="badge" data-ai-status>—</span>
      </div>
      <p class="hint">${esc(aiCfg.note || 'Endpoint OpenAI-compatible.')}</p>
      <form data-form-ai>
        <label class="pilihan"><input type="checkbox" name="enabled" ${ai.enabled ? 'checked' : ''}> Aktifkan mod AI</label>
        <div class="set-fields">
          <label class="set-wide-field">URL endpoint<input name="endpoint" type="url" maxlength="300" value="${esc(ai.endpoint || aiCfg.endpointDefault || '')}" placeholder="${esc(aiCfg.endpointHint || 'https://...')}" autocomplete="off"></label>
          <label>Model<input name="model" maxlength="120" value="${esc(ai.model || aiCfg.modelDefault || '')}" placeholder="${esc(aiCfg.modelHint || '')}" autocomplete="off"></label>
          <label>Kunci API<input name="key" type="password" maxlength="300" value="${esc(ai.key)}" autocomplete="off" placeholder="Kosongkan jika guna Worker"></label>
        </div>
        <p class="hint warn">${esc(aiCfg.warning || '')}</p>
        <details class="set-details">
          <summary>Guna Worker proksi (disyorkan)</summary>
          <p class="hint">Deploy folder <code>worker/</code> ke Cloudflare, simpan kunci sebagai secret, kemudian tampal URL Worker di atas dan kosongkan medan kunci. Panduan penuh ada dalam <code>worker/README.md</code>.</p>
        </details>
        <p class="hint" data-ai-status-teks></p>
        <p class="hint msg" data-msg-ai role="status"></p>
        <div class="row">
          <button class="btn" type="submit">Simpan tetapan AI</button>
          <button class="btn ghost" type="button" data-uji-ai>Uji sambungan</button>
        </div>
      </form>
    </section>

    <section class="card set-card set-wide">
      <div class="set-head">
        <div><p class="eyebrow">Data</p><h2>Sumber data</h2></div>
        <button class="btn ghost sm" type="button" data-sumber-refresh>Segarkan</button>
      </div>
      <p class="hint">Semua angka dikira terus daripada IndexedDB dan fail konfigurasi. Tiada data contoh.</p>
      <div data-sumber><p class="hint">Mengira…</p></div>
    </section>
  </div>`;

  /* ---------- Identiti ---------- */
  const formI = el.querySelector('[data-form-identiti]');
  const msgI = el.querySelector('[data-msg-identiti]');
  const statusI = el.querySelector('[data-identiti-status]');

  const isiIdentiti = data => {
    for (const k of ['sekolah', 'sekolahPendek', 'kod', 'alamat', 'telefon', 'emel']) {
      if (formI.elements[k]) formI.elements[k].value = data[k] || '';
    }
  };

  formI.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(formI));
    const next = simpan(data, cfg);
    if (!next) {
      setMsg(msgI, 'Storan peranti penuh. Identiti tidak dapat disimpan.', 'err');
      return;
    }
    ident = next;
    statusI.textContent = 'Disimpan pada peranti';
    if (data.emel && !next.emel) setMsg(msgI, 'Identiti disimpan, tetapi e-mel tidak sah dan dikosongkan.', 'err');
    else setMsg(msgI, 'Identiti disimpan pada peranti ini.', 'ok');
    renderLogo();
  });

  el.querySelector('[data-reset-identiti]').addEventListener('click', () => {
    if (!confirm('Set semula identiti kepada nilai config/app.json? Logo akan dibuang. Data guru dan cerapan tidak terjejas.')) return;
    ident = setSemula(cfg);
    isiIdentiti(ident);
    statusI.textContent = 'Daripada config/app.json';
    renderLogo();
    setMsg(msgI, 'Identiti diset semula.', 'ok');
  });

  /* ---------- Logo ---------- */
  const logoBox = el.querySelector('[data-logo-preview]');
  const logoStatus = el.querySelector('[data-logo-status]');
  const msgL = el.querySelector('[data-msg-logo]');

  const renderLogo = () => {
    logoBox.innerHTML = ident.logo
      ? `<img src="${esc(ident.logo)}" alt="Logo ${esc(ident.sekolah)}">`
      : `<span class="set-mark" aria-hidden="true">${esc(inisial(ident.sekolah))}</span><small>Belum ada logo</small>`;
    logoStatus.textContent = ident.logo ? 'Ada logo' : 'Belum ada';
  };
  renderLogo();

  el.querySelector('[data-logo-input]').addEventListener('change', async e => {
    const input = e.target;
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    setMsg(msgL, 'Memproses logo…');
    try {
      const data = await bacaLogo(file);
      const next = simpan({ logo: data }, cfg);
      if (!next || !next.logo) throw new Error('Logo terlalu besar atau tidak sah. Cuba fail yang lebih kecil.');
      ident = next;
      renderLogo();
      setMsg(msgL, 'Logo disimpan pada peranti ini.', 'ok');
    } catch (err) {
      setMsg(msgL, err.message || 'Logo gagal diproses.', 'err');
    }
  });

  el.querySelector('[data-logo-buang]').addEventListener('click', () => {
    if (!ident.logo) { setMsg(msgL, 'Tiada logo untuk dibuang.'); return; }
    if (!confirm('Buang logo sekolah? Identiti dan data lain tidak terjejas.')) return;
    const next = simpan({ logo: '' }, cfg);
    if (!next) { setMsg(msgL, 'Storan penuh. Logo tidak dapat dibuang.', 'err'); return; }
    ident = next;
    renderLogo();
    setMsg(msgL, 'Logo dibuang.', 'ok');
  });

  /* ---------- Foto guru ---------- */
  const grid = el.querySelector('[data-foto-grid]');
  const kira = el.querySelector('[data-foto-kira]');
  const cari = el.querySelector('[data-foto-cari]');
  const msgF = el.querySelector('[data-msg-foto]');

  const tapisFoto = () => {
    const q = cari.value.trim().toLowerCase();
    grid.querySelectorAll('.foto-kad').forEach(k => {
      k.hidden = Boolean(q) && !k.dataset.cari.includes(q);
    });
  };

  const renderFoto = async () => {
    const guru = await store.all('guru');
    guru.sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'ms', { numeric: true, sensitivity: 'base' }));
    const dengan = guru.filter(g => g.foto).length;
    kira.textContent = `${dengan}/${guru.length} bergambar`;
    if (!guru.length) {
      grid.innerHTML = '<p class="empty">Tiada guru. <a href="#/data">Tambah guru pada halaman Data</a>.</p>';
      return;
    }
    grid.innerHTML = guru.map(g => {
      const teks = `${g.nama || ''} ${g.panjitia || ''}`.toLowerCase();
      return `<article class="foto-kad" data-cari="${esc(teks)}">
        <div class="foto-avatar">${g.foto
          ? `<img src="${esc(g.foto)}" alt="Foto ${esc(g.nama)}" loading="lazy">`
          : `<span aria-hidden="true">${esc(inisial(g.nama))}</span>`}</div>
        <div class="foto-info"><b>${esc(g.nama)}</b><small>${esc(g.panjitia || 'Panitia belum ditetapkan')}</small></div>
        <div class="foto-act">
          <label class="btn ghost sm">Foto<input type="file" accept="image/png,image/jpeg,image/webp" data-foto-id="${esc(g.id)}" hidden></label>
          ${g.foto ? `<button class="btn ghost sm" type="button" data-foto-buang="${esc(g.id)}">Buang</button>` : ''}
        </div>
      </article>`;
    }).join('');
    tapisFoto();
  };

  grid.addEventListener('change', async e => {
    const input = e.target.closest('input[type=file]');
    if (!input) return;
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    const id = input.dataset.fotoId;
    setMsg(msgF, 'Memproses foto…');
    try {
      const data = await bacaFoto(file);
      const rows = await store.all('guru');
      const g = rows.find(r => r.id === id);
      if (!g) throw new Error('Rekod guru tidak dijumpai. Muat semula halaman.');
      await store.put('guru', { ...g, foto: data, updatedAt: new Date().toISOString() });
      await renderFoto();
      setMsg(msgF, 'Foto disimpan pada peranti ini.', 'ok');
    } catch (err) {
      setMsg(msgF, err.message || 'Foto gagal diproses.', 'err');
    }
  });

  grid.addEventListener('click', async e => {
    const btn = e.target.closest('[data-foto-buang]');
    if (!btn) return;
    if (!confirm('Buang foto guru ini? Rekod guru tidak dipadam.')) return;
    try {
      const rows = await store.all('guru');
      const g = rows.find(r => r.id === btn.dataset.fotoBuang);
      if (!g) throw new Error('Rekod guru tidak dijumpai.');
      await store.put('guru', { ...g, foto: '', updatedAt: new Date().toISOString() });
      await renderFoto();
      setMsg(msgF, 'Foto dibuang. Rekod guru kekal.', 'ok');
    } catch (err) {
      setMsg(msgF, err.message || 'Foto tidak dapat dibuang.', 'err');
    }
  });

  cari.addEventListener('input', tapisFoto);
  await renderFoto();

  /* ---------- Tema ---------- */
  const temaMount = el.querySelector('[data-tema-mount]');
  const temaStatus = el.querySelector('[data-tema-status]');
  const apiTema = await pasangTema(temaMount);
  if (apiTema && temaStatus) temaStatus.textContent = `${apiTema.semua().length} pilihan`;

  window.addEventListener('hashchange', () => {
    if (typeof temaMount._temaCleanup === 'function') temaMount._temaCleanup();
  }, { once: true });

  /* ---------- Butang terapung ---------- */
  const fabInput = el.querySelector('[data-fab-chat]');
  const fabStatus = el.querySelector('[data-fab-status]');
  const msgFab = el.querySelector('[data-msg-fab]');
  let pilihan = bacaPilihan();

  const setFab = () => {
    fabInput.checked = pilihan.fabChat;
    fabStatus.textContent = pilihan.fabChat ? 'Dipaparkan' : 'Disembunyikan';
    fabStatus.className = 'badge' + (pilihan.fabChat ? ' ok' : '');
  };
  setFab();

  fabInput.addEventListener('change', () => {
    const next = simpanPilihan({ fabChat: fabInput.checked });
    if (!next) {
      setFab();
      setMsg(msgFab, 'Storan penuh. Pilihan tidak dapat disimpan.', 'err');
      return;
    }
    pilihan = next;
    setFab();
    setMsg(msgFab, next.fabChat ? 'Butang terapung dipaparkan.' : 'Butang terapung disembunyikan. Hidupkan semula di sini bila perlu.', 'ok');
  });

  /* ---------- AI ---------- */
  const formA = el.querySelector('[data-form-ai]');
  const msgA = el.querySelector('[data-msg-ai]');
  const statusA = el.querySelector('[data-ai-status]');
  const statusTeks = el.querySelector('[data-ai-status-teks]');
  const btnUji = el.querySelector('[data-uji-ai]');

  const setAiStatus = () => {
    const on = sediaAI(ai);
    const st = bacaStatusAI();
    statusA.textContent = on ? (st.ok ? 'Aktif · disahkan' : 'Aktif · belum diuji') : 'Tidak aktif';
    statusA.className = 'badge' + (on && st.ok ? ' ok' : '');
    statusTeks.textContent = st.masa
      ? `Status terakhir: ${st.ok ? 'berjaya' : 'gagal'} · ${formatCap(st.masa)}${st.mesej ? ` · ${st.mesej}` : ''}`
      : 'Belum ada ujian sambungan. Tekan Uji sambungan selepas menyimpan.';
  };
  setAiStatus();

  const ambilAI = () => {
    const enabled = formA.elements.enabled.checked;
    const endpoint = formA.elements.endpoint.value.trim();
    const model = formA.elements.model.value.trim();
    const key = formA.elements.key.value.trim();

    if (enabled && (!endpoint || !model)) {
      setMsg(msgA, 'Untuk aktifkan AI, isi URL endpoint dan model.', 'err');
      return null;
    }
    if (endpoint && !/^https?:\/\//i.test(endpoint)) {
      setMsg(msgA, 'URL mesti bermula dengan https:// atau http://.', 'err');
      return null;
    }

    const next = simpanAI({ enabled, endpoint, model, key });
    if (!next) {
      setMsg(msgA, 'Storan penuh. Tetapan AI tidak dapat disimpan.', 'err');
      return null;
    }
    ai = next;
    setAiStatus();
    return next;
  };

  formA.addEventListener('submit', e => {
    e.preventDefault();
    const next = ambilAI();
    if (!next) return;
    const asas = sediaAI(ai) ? 'Mod AI aktif.' : 'Tetapan AI disimpan. Mod AI tidak aktif.';
    const nota = next.key ? ' Kunci disimpan pada peranti ini; gunakan Worker proksi untuk produksi.' : '';
    setMsg(msgA, asas + nota, next.key ? 'warn' : 'ok');
  });

  btnUji.addEventListener('click', async () => {
    const next = ambilAI();
    if (!next) return;
    if (!sediaAI(next)) {
      setMsg(msgA, 'Aktifkan mod AI dan isi URL serta model sebelum ujian.', 'err');
      return;
    }
    btnUji.disabled = true;
    setMsg(msgA, 'Menguji sambungan AI…');
    try {
      const jawapan = await ujiAI();
      setAiStatus();
      setMsg(msgA, `Sambungan berjaya. Jawapan ujian: ${String(jawapan).slice(0, 80)}`, 'ok');
    } catch (err) {
      setAiStatus();
      setMsg(msgA, 'Ujian gagal: ' + (err.message || 'ralat tidak diketahui.'), 'err');
    } finally {
      btnUji.disabled = false;
    }
  });

  /* ---------- Sumber data ---------- */
  const sumberBox = el.querySelector('[data-sumber]');

  const renderSumber = async () => {
    sumberBox.innerHTML = '<p class="hint">Mengira…</p>';
    try {
      const r = await ringkasanSumber(ctx);
      sumberBox.innerHTML = `<div class="sumber-grid">
        ${r.stores.map(x => `<div class="sumber-item"><span>${esc(x.label)}</span><b>${x.count}</b><small>${x.importable ? 'IndexedDB · import CSV/XLSX' : 'IndexedDB'}</small></div>`).join('')}
      </div>
      <div class="sumber-meta">
        <p><b>Jumlah rekod:</b> ${r.jumlahRekod} · <b>Rekod terakhir dikemas kini:</b> ${esc(r.terbaruTeks)}</p>
        <p><b>Konfigurasi:</b> ${r.config.halaman} halaman · ${r.config.kitaran} kitaran · ${r.config.tema} tema · ${r.config.instrumen} instrumen</p>
        ${r.manifest
          ? `<p><b>Manifes sistem:</b> ${r.manifest.files} fail · ${r.manifest.totalKB} KB · dijana ${esc(r.manifest.generatedAtLocal || r.manifest.generatedAt || '—')}</p>`
          : '<p class="hint">Manifes sistem belum dijana. Jalankan <code>node tools/manifest.js</code>.</p>'}
      </div>`;
    } catch (err) {
      sumberBox.innerHTML = `<p class="err">${esc(err.message || 'Sumber data gagal dibaca.')}</p>`;
    }
  };

  el.querySelector('[data-sumber-refresh]').addEventListener('click', renderSumber);
  await renderSumber();
}
