// Halaman Aduan: senarai, penapis, butiran, komen, eksport dan import.
// Semua rekod datang daripada IndexedDB melalui core/aduan.js.

import { esc, pilihanHtml, beritahu } from './util.js';
import { senaraiAduan, ringkasanAduan, muatTurunAduan, importAduan, formatMasa } from './aduan.js';
import { bukaAduanBaru, bukaButiranAduan } from './aduan-ui.js';

const opsyen = (ent, key) => {
  const f = ent?.aduan?.fields?.find(x => x.key === key);
  return Array.isArray(f?.options) ? f.options : [];
};

const setMsg = (el, teks, jenis = '') => {
  el.textContent = teks;
  el.className = `hint msg ${jenis}`.trim();
};

export async function aduan(el, ctx) {
  const { store, cfg, ent } = ctx;
  let rows = await senaraiAduan(store);

  const jenis = opsyen(ent, 'jenis');
  const status = opsyen(ent, 'status');
  const keutamaan = opsyen(ent, 'keutamaan');
  const state = { q: '', status: '', jenis: '', keutamaan: '' };

  el.innerHTML = `<div class="aduan-top">
    <div class="aduan-sum" data-sum></div>
    <div class="row aduan-act">
      <button class="btn" type="button" data-baru>Lapor masalah</button>
      <button class="btn ghost" type="button" data-eksport>Eksport bugs.report</button>
      <label class="btn ghost">Import<input type="file" accept=".report,.json,application/json" data-import hidden></label>
    </div>
  </div>

  <div class="card aduan-filters">
    <label>Cari<input type="search" data-q placeholder="Tajuk, butiran atau nama"></label>
    <label>Status<select data-status><option value="">Semua</option>${pilihanHtml(status, '')}</select></label>
    <label>Jenis<select data-jenis><option value="">Semua</option>${pilihanHtml(jenis, '')}</select></label>
    <label>Keutamaan<select data-keutamaan><option value="">Semua</option>${pilihanHtml(keutamaan, '')}</select></label>
  </div>

  <p class="hint msg" data-msg role="status"></p>
  <div class="aduan-list" data-list></div>`;

  const sum = el.querySelector('[data-sum]');
  const list = el.querySelector('[data-list]');
  const msg = el.querySelector('[data-msg]');
  const cari = el.querySelector('[data-q]');
  const selStatus = el.querySelector('[data-status]');
  const selJenis = el.querySelector('[data-jenis]');
  const selUtama = el.querySelector('[data-keutamaan]');
  const importInput = el.querySelector('[data-import]');

  const renderSum = () => {
    const k = ringkasanAduan(rows);
    const item = (label, n, kelas = '') => `<div class="aduan-stat ${kelas}"><b>${n}</b><span>${label}</span></div>`;
    sum.innerHTML = [
      item('Jumlah', k.jumlah),
      item('Baru', k.baru),
      item('Aktif', k.aktif),
      item('Kritikal', k.kritikal, 'danger'),
      item('Selesai', k.selesai, 'ok')
    ].join('');
  };

  const renderList = () => {
    const q = state.q.toLowerCase();
    const tapis = rows.filter(r => {
      if (state.status && r.status !== state.status) return false;
      if (state.jenis && r.jenis !== state.jenis) return false;
      if (state.keutamaan && r.keutamaan !== state.keutamaan) return false;
      if (!q) return true;
      return `${r.tajuk || ''} ${r.butiran || ''} ${r.nama || ''} ${r.halaman || ''}`
        .toLowerCase().includes(q);
    });

    if (!tapis.length) {
      list.innerHTML = `<p class="empty">${rows.length
        ? 'Tiada aduan sepadan dengan penapis.'
        : 'Tiada aduan. Tekan Lapor masalah untuk mula.'}</p>`;
      return;
    }

    list.innerHTML = tapis.map(r => {
      const ringkas = String(r.butiran || '').replace(/\s+/g, ' ').trim();
      const potong = ringkas.length > 180 ? `${ringkas.slice(0, 180)}…` : ringkas;
      const kelasStatus = r.status === 'Selesai' || r.status === 'Ditutup' ? ' ok' : '';
      const kelasUtama = r.keutamaan === 'Kritikal' ? ' danger' : '';
      return `<article class="aduan-kad">
        <div class="aduan-kad-head">
          <div class="aduan-badges">
            <span class="badge">${esc(r.jenis)}</span>
            <span class="badge${kelasUtama}">${esc(r.keutamaan)}</span>
            <span class="badge${kelasStatus}">${esc(r.status)}</span>
          </div>
          <time datetime="${esc(r.dikemasKini || r.dicipta)}">${esc(formatMasa(r.dikemasKini || r.dicipta))}</time>
        </div>
        <h3>${esc(r.tajuk)}</h3>
        <p>${esc(potong)}</p>
        <div class="aduan-kad-foot">
          <span>${esc(r.halaman || '—')} · ${esc(r.sumber || 'halaman')}${r.nama ? ` · ${esc(r.nama)}` : ''}</span>
          <button class="btn ghost sm" type="button" data-buka="${esc(r.id)}">Buka</button>
        </div>
      </article>`;
    }).join('');
  };

  const muatSemula = async () => {
    rows = await senaraiAduan(store);
    renderSum();
    renderList();
  };

  cari.addEventListener('input', () => { state.q = cari.value; renderList(); });
  selStatus.addEventListener('change', () => { state.status = selStatus.value; renderList(); });
  selJenis.addEventListener('change', () => { state.jenis = selJenis.value; renderList(); });
  selUtama.addEventListener('change', () => { state.keutamaan = selUtama.value; renderList(); });

  el.querySelector('[data-baru]').addEventListener('click', async () => {
    try {
      const rec = await bukaAduanBaru(ctx, { halaman: 'Aduan' });
      if (rec) {
        await muatSemula();
        setMsg(msg, 'Aduan disimpan pada peranti ini bersama cap masa.', 'ok');
      }
    } catch (err) {
      setMsg(msg, err.message || 'Aduan gagal disimpan.', 'err');
    }
  });

  el.querySelector('[data-eksport]').addEventListener('click', () => {
    if (!rows.length) {
      setMsg(msg, 'Tiada aduan untuk dieksport.');
      return;
    }
    try {
      const nama = muatTurunAduan(rows, cfg);
      setMsg(msg, `Fail dimuat turun: ${nama}`, 'ok');
    } catch (err) {
      setMsg(msg, err.message || 'Eksport gagal.', 'err');
    }
  });

  importInput.addEventListener('change', async () => {
    const f = importInput.files[0];
    importInput.value = '';
    if (!f) return;
    setMsg(msg, 'Mengimport ' + f.name + '…');
    try {
      const data = JSON.parse(await f.text());
      const hasil = await importAduan(store, data);
      await muatSemula();
      await beritahu(`<h2>Import aduan</h2><p><b>${hasil.tambah}</b> ditambah, <b>${hasil.kemas}</b> dikemas kini, <b>${hasil.langkau}</b> dilangkau.</p><p class="hint">Tiada aduan sedia ada dipadam.</p>`);
      setMsg(msg, 'Import selesai.', 'ok');
    } catch (err) {
      setMsg(msg, '', 'err');
      await beritahu(`<h2>Import gagal</h2><p class="err">${esc(err.message || 'Fail tidak sah.')}</p>`);
    }
  });

  list.addEventListener('click', async e => {
    const b = e.target.closest('[data-buka]');
    if (!b) return;
    try {
      await bukaButiranAduan(ctx, b.dataset.buka, muatSemula);
    } catch (err) {
      setMsg(msg, err.message || 'Aduan tidak dapat dibuka.', 'err');
    }
  });

  renderSum();
  renderList();
}
