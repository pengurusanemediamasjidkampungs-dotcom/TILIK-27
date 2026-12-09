// Dialog aduan yang dikongsi oleh halaman Aduan dan chatbot.
// Semua rekod disimpan melalui core/aduan.js; tiada data contoh.

import { esc } from './util.js';
import { ciptaAduan, kemasKiniAduan, tambahKomen, formatMasa } from './aduan.js';

const opsyen = (ent, key) => {
  const f = ent?.aduan?.fields?.find(x => x.key === key);
  return Array.isArray(f?.options) ? f.options : [];
};

const kelasStatus = s => (s === 'Selesai' || s === 'Ditutup' ? ' ok' : '');
const kelasUtama = s => (s === 'Kritikal' ? ' danger' : '');

export async function bukaAduanBaru(ctx, preset = {}) {
  const jenis = opsyen(ctx.ent, 'jenis');
  const keutamaan = opsyen(ctx.ent, 'keutamaan');
  const jenisLalai = jenis.includes('Bug') ? 'Bug' : (jenis[0] || '');
  const utamaLalai = keutamaan.includes('Sederhana') ? 'Sederhana' : (keutamaan[0] || '');

  const d = document.createElement('dialog');
  d.className = 'aduan-dialog';
  d.innerHTML = `<form data-form>
    <div class="bar"><h2>Lapor masalah</h2><button class="btn ghost sm" type="button" data-tutup>Tutup</button></div>
    <label>Tajuk<input name="tajuk" maxlength="120" required value="${esc(preset.tajuk || '')}"></label>
    <div class="grid-2">
      <label>Jenis<select name="jenis">${jenis.map(x => `<option${x === (preset.jenis || jenisLalai) ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label>Keutamaan<select name="keutamaan">${keutamaan.map(x => `<option${x === (preset.keutamaan || utamaLalai) ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    </div>
    <label>Halaman<input name="halaman" maxlength="80" value="${esc(preset.halaman || '')}"></label>
    <label>Butiran<textarea name="butiran" rows="6" maxlength="4000" required>${esc(preset.butiran || '')}</textarea></label>
    <div class="grid-2">
      <label>Nama<input name="nama" maxlength="80" value="${esc(preset.nama || '')}"></label>
      <label>Hubungan<input name="hubungan" maxlength="120" value="${esc(preset.hubungan || '')}"></label>
    </div>
    <p class="hint msg" data-msg role="status"></p>
    <div class="row">
      <button class="btn" type="submit">Hantar aduan</button>
      <button class="btn ghost" type="button" data-tutup>Batal</button>
    </div>
  </form>`;

  document.body.append(d);
  const form = d.querySelector('[data-form]');
  const msg = d.querySelector('[data-msg]');
  let hasil = null;

  const tutup = () => { if (d.open) d.close(); d.remove(); };
  const selesai = new Promise(res => {
    d.addEventListener('close', () => res(hasil), { once: true });
  });

  d.querySelectorAll('[data-tutup]').forEach(b => b.addEventListener('click', tutup));
  d.addEventListener('click', e => { if (e.target === d) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.sumber = preset.sumber || 'halaman';
    msg.textContent = 'Menyimpan…';
    msg.className = 'hint msg';
    try {
      hasil = await ciptaAduan(ctx.store, data);
      tutup();
    } catch (err) {
      msg.textContent = err.message || 'Aduan gagal disimpan.';
      msg.className = 'hint msg err';
    }
  });

  d.showModal();
  return selesai;
}

export async function bukaButiranAduan(ctx, id, onChanged) {
  const bacaSemula = async () => {
    const rows = await ctx.store.all('aduan');
    return rows.find(r => r.id === id) || null;
  };

  let rec = await bacaSemula();
  if (!rec) throw new Error('Aduan tidak dijumpai.');

  const statusOpts = opsyen(ctx.ent, 'status');
  const d = document.createElement('dialog');
  d.className = 'aduan-dialog aduan-detail-dialog';
  d.innerHTML = `<div class="aduan-detail">
    <div class="bar"><h2>Butiran aduan</h2><button class="btn ghost sm" type="button" data-tutup>Tutup</button></div>
    <div data-kandungan></div>
    <p class="hint msg" data-msg-detail role="status"></p>
  </div>`;

  document.body.append(d);
  const kandungan = d.querySelector('[data-kandungan]');
  const msg = d.querySelector('[data-msg-detail]');

  const tutup = () => { if (d.open) d.close(); d.remove(); };
  d.querySelector('[data-tutup]').addEventListener('click', tutup);
  d.addEventListener('click', e => { if (e.target === d) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });

  const lukis = () => {
    const sejarah = Array.isArray(rec.sejarah) ? rec.sejarah.slice().reverse() : [];
    const komen = Array.isArray(rec.komen) ? rec.komen : [];
    kandungan.innerHTML = `
      <div class="aduan-detail-head">
        <div class="aduan-badges">
          <span class="badge">${esc(rec.jenis)}</span>
          <span class="badge${kelasUtama(rec.keutamaan)}">${esc(rec.keutamaan)}</span>
          <span class="badge${kelasStatus(rec.status)}">${esc(rec.status)}</span>
        </div>
        <p class="hint">Dicipta ${esc(formatMasa(rec.dicipta))} · Dikemas kini ${esc(formatMasa(rec.dikemasKini))}</p>
      </div>
      <h3>${esc(rec.tajuk)}</h3>
      <p class="aduan-butiran">${esc(rec.butiran).replace(/\n/g, '<br>')}</p>
      <dl class="aduan-meta">
        <div><dt>Halaman</dt><dd>${esc(rec.halaman || '—')}</dd></div>
        <div><dt>Sumber</dt><dd>${esc(rec.sumber || 'halaman')}</dd></div>
        <div><dt>Nama</dt><dd>${esc(rec.nama || '—')}</dd></div>
        <div><dt>Hubungan</dt><dd>${esc(rec.hubungan || '—')}</dd></div>
      </dl>

      <form data-form-kemas class="aduan-form">
        <h3>Kemas kini</h3>
        <label>Status<select name="status">${statusOpts.map(x => `<option${x === rec.status ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        <label>Tindak balas<textarea name="tindakBalas" rows="4" maxlength="4000">${esc(rec.tindakBalas || '')}</textarea></label>
        <button class="btn" type="submit">Simpan perubahan</button>
      </form>

      <form data-form-komen class="aduan-form">
        <h3>Tambah komen</h3>
        <label>Komen<textarea name="teks" rows="3" maxlength="2000" required></textarea></label>
        <button class="btn ghost" type="submit">Tambah komen</button>
      </form>

      <h3>Sejarah</h3>
      <ol class="aduan-sejarah">${sejarah.length ? sejarah.map(x => `<li>
        <time>${esc(formatMasa(x.masa))}</time>
        <b>${esc(x.oleh || 'Pengguna')}</b>
        <span>${esc(x.tindakan || '')}</span>
        ${x.nota ? `<small>${esc(x.nota).replace(/\n/g, '<br>')}</small>` : ''}
      </li>`).join('') : '<li class="empty">Tiada sejarah.</li>'}</ol>

      <h3>Komen</h3>
      <ul class="aduan-komen">${komen.length ? komen.map(x => `<li>
        <b>${esc(x.oleh || 'Pengguna')}</b>
        <time>${esc(formatMasa(x.masa))}</time>
        <p>${esc(x.teks).replace(/\n/g, '<br>')}</p>
      </li>`).join('') : '<li class="empty">Tiada komen.</li>'}</ul>`;
  };

  const simpanSemula = async () => {
    rec = await bacaSemula();
    if (!rec) throw new Error('Aduan tidak dijumpai selepas dikemas kini.');
    lukis();
    if (typeof onChanged === 'function') await onChanged();
  };

  d.addEventListener('submit', async e => {
    if (e.target.matches('[data-form-kemas]')) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      msg.textContent = 'Menyimpan perubahan…';
      msg.className = 'hint msg';
      try {
        await kemasKiniAduan(ctx.store, id, {
          status: data.status,
          tindakBalas: data.tindakBalas
        }, rec.nama || 'Pengguna', 'Dikemas kini melalui halaman Aduan');
        await simpanSemula();
        msg.textContent = 'Perubahan disimpan.';
        msg.className = 'hint msg ok';
      } catch (err) {
        msg.textContent = err.message || 'Perubahan gagal disimpan.';
        msg.className = 'hint msg err';
      }
    }

    if (e.target.matches('[data-form-komen]')) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      msg.textContent = 'Menambah komen…';
      msg.className = 'hint msg';
      try {
        await tambahKomen(ctx.store, id, data.teks, rec.nama || 'Pengguna');
        await simpanSemula();
        msg.textContent = 'Komen ditambah.';
        msg.className = 'hint msg ok';
      } catch (err) {
        msg.textContent = err.message || 'Komen gagal ditambah.';
        msg.className = 'hint msg err';
      }
    }
  });

  lukis();
  d.showModal();
}
