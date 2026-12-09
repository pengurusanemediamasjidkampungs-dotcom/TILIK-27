// Pendaftaran komponen. Elemen HTML: <div data-c="nama" ...>. Tambah komponen baharu dalam REG.
import { bacaFail, susunBaris, gabungRekod } from './import.js';
import { get, esc, ask, beritahu } from './util.js';
import { setting } from './setting.js';
import { chatbot } from './chatbot.js';
import { aduan } from './ui-aduan.js';
import { memo } from './memo.js';
import { alatMasa } from './alat-masa.js';
import { waktuSolat } from './waktu-solat.js';
import { bacaDraf, padamDraf } from './draf.js';

export { get, esc };
const reload = () => window.tilikReload();
async function options(f, ctx) {
  const o = f.options; if (Array.isArray(o)) return o;
  if (o?.startsWith('cfg:')) return get(ctx.cfg, o.slice(4));
  if (o?.startsWith('ref:')) { const [e, k] = o.slice(4).split('.'); return (await ctx.store.all(e)).map(r => r[k]); }
  return [];
}
async function formHtml(s, rec, ctx) {
  let h = '';
  for (const f of s.fields) {
    if (f.hideInForm || f.type === 'foto') continue;
    const v = esc(rec[f.key] ?? ''), req = f.required ? 'required' : '';
    h += `<label>${esc(f.label)}`;
    if (f.type === 'select') h += `<select name="${f.key}" ${req}><option value=""></option>${(await options(f, ctx)).map(x => `<option ${x === rec[f.key] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') h += `<textarea name="${f.key}" rows="4" ${req}>${v}</textarea>`;
    else h += `<input name="${f.key}" type="${f.type || 'text'}" value="${v}" ${req}>`;
    h += '</label>';
  }
  return h;
}
const REG = {
  async metric(el, { store }) {
    const [op, e, flt] = el.dataset.expr.split(':'); let rows = await store.all(e);
    if (flt) { const [k, v] = flt.split('='); rows = rows.filter(r => String(r[k]) === v); }
    let v = rows.length;
    if (op === 'avg') { const n = rows.map(r => Number(r[el.dataset.field])).filter(x => !isNaN(x)); v = n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : 0; }
    el.textContent = v + (el.dataset.suffix || '');
  },
  async upcoming(el, { store }) {
    const r = (await store.all('cerapan')).filter(x => x.status !== 'selesai' && x.tarikh).sort((a, b) => a.tarikh.localeCompare(b.tarikh)).slice(0, 5);
    el.innerHTML = r.length ? `<ul class="list">${r.map(x => `<li><b>${esc(x.guru)}</b> ${esc(x.kitaran)} <span>${esc(x.tarikh)}</span></li>`).join('')}</ul>` : '<p class="empty">Tiada cerapan berjadual. Tetapkan tarikh pada halaman Jadual.</p>';
  },
  async crud(el, ctx) {
    const key = el.dataset.entity, s = ctx.ent[key], { store } = ctx;
    const tableFields = s.fields.filter(f => !f.hideInTable && f.type !== 'foto');
    const importFields = s.fields.filter(f => f.type !== 'foto');
    const namaKey = importFields[0]?.key || s.fields[0].key;
    const rows = (await store.all(key)).sort((a, b) => String(a[namaKey] ?? '').localeCompare(String(b[namaKey] ?? ''), 'ms', { numeric: true, sensitivity: 'base' }));
    const tajuk = importFields.map(f => f.label).join(', ');
    const sel = (r, f) => {
      const val = esc(r[f.key]);
      if (f.key === 'nama' && r.foto) return `<span class="nama-sel"><img class="avatar avatar-xs" src="${esc(r.foto)}" alt=""> <span>${val}</span></span>`;
      return val;
    };
    el.innerHTML = `<div class="bar"><h2>${esc(s.label)}</h2><div class="row">${s.import ? `<label class="btn ghost">Muat naik fail<input type="file" accept=".csv,.txt,.tsv,.xlsx,.xlsm" hidden></label><button class="btn ghost" data-act="paste">Tampal senarai</button>` : ''}<button class="btn" data-act="add">Tambah</button></div></div>` +
      (s.import ? `<p class="hint">CSV/XLSX. Tajuk: ${esc(tajuk)}. Nama sedia ada dikemas kini, bukan diduplikasi.</p><p class="hint msg" role="status"></p>` : '') +
      (rows.length ? `<div class="scroll" tabindex="0" role="region" aria-label="Senarai ${esc(s.label)}"><table><thead><tr>${tableFields.map(f => `<th scope="col">${esc(f.label)}</th>`).join('')}<th scope="col" aria-label="Tindakan"></th></tr></thead><tbody>${rows.map(r => `<tr>${tableFields.map(f => `<td data-label="${esc(f.label)}">${sel(r, f)}</td>`).join('')}<td class="act"><button class="btn sm ghost" data-act="edit" data-id="${r.id}">Ubah</button><button class="btn sm danger" data-act="del" data-id="${r.id}">Padam</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${esc(s.empty || 'Tiada rekod.')}</p>`);
    el.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.act, rec = rows.find(r => r.id === b.dataset.id) || {};
      if (a === 'add' || a === 'edit') { const d = await ask(`<h2>${a === 'add' ? 'Tambah' : 'Ubah'} ${esc(s.label)}</h2>` + await formHtml(s, rec, ctx)); if (d) { await store.put(key, { ...rec, ...d }); reload(); } }
      if (a === 'del' && confirm('Padam rekod ini?')) { await store.del(key, rec.id); reload(); }
      if (a === 'paste') { const d = await ask(`<h2>Tampal senarai ${esc(s.label)}</h2><label>Satu nama setiap baris<textarea name="t" rows="8" required></textarea></label>`); if (d) { for (const n of d.t.split('\n').map(x => x.trim()).filter(Boolean)) await store.put(key, { [namaKey]: n }); reload(); } }
    };
    const fail = el.querySelector('input[type=file]');
    if (fail) fail.onchange = async () => {
      const f = fail.files[0]; fail.value = '';
      if (!f) return;
      const msg = el.querySelector('.msg');
      msg.textContent = 'Membaca ' + f.name + '…';
      try {
        const { map, data } = susunBaris(await bacaFail(f), importFields);
        const hasil = gabungRekod(await store.all(key), data, map, importFields);
        for (const r of hasil.tambah) await store.put(key, r);
        for (const r of hasil.kemas) await store.put(key, r);
        const sebab = hasil.sebab.length ? `<p class="hint">${esc(hasil.sebab.join(', '))}.</p>` : '';
        await beritahu(`<h2>Import ${esc(s.label)}</h2><p><b>${hasil.tambah.length}</b> ditambah, <b>${hasil.kemas.length}</b> dikemas kini, <b>${hasil.sama}</b> tiada perubahan, <b>${hasil.langkau}</b> dilangkau.</p>${sebab}<p class="hint">Tiada rekod sedia ada dipadam.</p>`);
        reload();
      } catch (e) {
        msg.textContent = '';
        await beritahu(`<h2>Import gagal</h2><p class="err">${esc(e.message)}</p><p class="hint">Baris pertama fail: ${esc(tajuk)}.</p>`);
      }
    };
  },
  async scheduler(el, { store, cfg }) {
    el.innerHTML = '<p class="hint">Jana satu rekod cerapan bagi setiap guru untuk setiap kitaran.</p><div class="row"><button class="btn" data-act="gen">Jana jadual</button></div><p class="hint msg" role="status"></p>';
    el.onclick = async () => {
      const g = await store.all('guru'), p = await store.all('pencerap'), have = await store.all('cerapan');
      const msg = el.querySelector('.msg');
      if (!g.length) { msg.textContent = 'Tambah guru dahulu pada halaman Data.'; return; }
      let n = 0;
      for (const k of cfg.cycles) {
        for (let i = 0; i < g.length; i++) {
          const t = g[i];
          if (have.some(h => h.guru === t.nama && h.kitaran === k)) continue;
          await store.put('cerapan', { guru: t.nama, kitaran: k, pencerap: p.length ? p[i % p.length].nama : '', tarikh: '', status: 'dirancang' });
          n++;
        }
      }
      msg.textContent = n ? `${n} rekod dijana.` : 'Tiada rekod baharu; jadual sudah lengkap.';
      if (n) setTimeout(reload, 300);
    };
  },
  async scorer(el, { store, cfg, j }) {
    const recs = (await store.all('cerapan')).filter(r => r.status !== 'selesai'), ins = await j('config/instruments/index.json');
    if (!recs.length) { el.innerHTML = '<p class="empty">Tiada cerapan menunggu. Jana jadual dahulu.</p>'; return; }
    el.innerHTML = `<p class="hint">Pilih cerapan dan instrumen. Tekan skor bagi setiap item, kemudian simpan.</p><label>Cerapan<select id="sr">${recs.map(r => `<option value="${r.id}">${esc(r.guru)} · ${esc(r.kitaran)}</option>`).join('')}</select></label>
      <label>Instrumen<select id="si">${ins.map(i => `<option value="${i.id}" ${i.id === cfg.defaultInstrument ? 'selected' : ''}>${esc(i.label)}</option>`).join('')}</select></label><div id="form"></div>`;
    const draw = async () => {
      const def = ins.find(i => i.id === el.querySelector('#si').value), I = await j(def.file), sc = {}, F = el.querySelector('#form');
      const calc = () => { let a = 0, m = 0; I.domains.forEach(d => d.items.forEach(t => { if (sc[t.code] != null) { a += sc[t.code] * t.weight; } m += I.maxScore * t.weight; }));
        const pc = m ? Math.round(a / m * 100) : 0; return { pc, band: (I.bands.find(b => pc >= b.min) || {}).label || '' }; };
      F.innerHTML = I.domains.map(d => `<fieldset><legend>${esc(d.name)}</legend>${d.items.map(t => `<div class="item"><p>${esc(t.text)}</p><div class="row" role="group" aria-label="${esc(t.text)}">${Array.from({ length: I.maxScore + 1 }, (_, n) => `<button type="button" class="btn sc" data-code="${t.code}" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>`).join('')}</fieldset>`).join('') +
        `<p class="result" role="status"></p><label>Catatan dan cadangan<textarea id="ct" rows="4"></textarea></label>${bacaDraf() ? '<div class="draf-row"><button class="btn ghost sm" type="button" id="ct-draf">Guna draf chatbot</button><button class="btn ghost sm" type="button" id="ct-draf-padam">Padam draf</button></div>' : ''}<button class="btn save" id="save">Simpan cerapan</button>`;
      const show = () => { const r = calc(); F.querySelector('.result').textContent = `Skor: ${r.pc}% ${r.band}`; };
      F.onclick = async e => {
        const b = e.target.closest('.sc');
        if (b) { sc[b.dataset.code] = +b.dataset.n; F.querySelectorAll(`[data-code="${b.dataset.code}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); show(); }
        if (e.target.id === 'ct-draf') {
          const d = bacaDraf(), ta = F.querySelector('#ct');
          if (!d || !ta) return;
          if (ta.value.trim() && !confirm('Ganti catatan sedia ada dengan draf chatbot?')) return;
          ta.value = d.teks;
          ta.focus();
          ta.setSelectionRange(ta.value.length, ta.value.length);
          return;
        }
        if (e.target.id === 'ct-draf-padam') {
          if (!confirm('Padam draf chatbot yang disimpan?')) return;
          padamDraf();
          e.target.closest('.draf-row')?.remove();
          return;
        }
        if (e.target.id === 'save') { const r = calc(), rec = recs.find(x => x.id === el.querySelector('#sr').value); await store.put('cerapan', { ...rec, skor: sc, peratus: r.pc, band: r.band, instrumen: I.id, catatan: F.querySelector('#ct').value, status: 'selesai' }); reload(); }
      }; show();
    };
    el.querySelector('#si').onchange = draw; draw();
  },
  async report(el, { store, cfg }) {
    const rows = (await store.all('cerapan')).filter(r => r.status === 'selesai').sort((a, b) => String(a.guru ?? '').localeCompare(String(b.guru ?? ''), 'ms', { numeric: true, sensitivity: 'base' }));
    el.innerHTML = rows.length ? `<p class="hint">Tekan Cetak untuk jana laporan cerapan selesai.</p><ul class="list">${rows.map(r => `<li><span><b>${esc(r.guru)}</b> ${esc(r.kitaran)} ${r.peratus}% ${esc(r.band)}</span><button class="btn sm" data-id="${r.id}">Cetak</button></li>`).join('')}</ul>` : '<p class="empty">Tiada cerapan selesai. Selesaikan cerapan pada halaman Cerapan.</p>';
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const r = rows.find(x => x.id === b.dataset.id);
      const t = document.querySelector('template[data-tpl]').innerHTML, P = document.getElementById('print');
      P.innerHTML = t.replace(/\{\{([\w.]+)\}\}/g, (_, k) => esc(k.includes('.') ? get(cfg, k) : r[k])); P.hidden = false; print(); P.hidden = true;
    };
  },
  async backup(el, { store, cfg }) {
    el.innerHTML = '<div class="row"><button class="btn" data-act="out">Muat turun sandaran</button><label class="btn ghost">Pulihkan fail<input type="file" accept=".json,application/json" hidden></label></div><p class="hint">Fail JSON. Pulihkan menggabung rekod; tiada data dipadam.</p><p class="hint msg" role="status"></p>';
    const msg = el.querySelector('.msg');
    el.onclick = async e => {
      if (e.target.dataset.act !== 'out') return;
      const d = new Date(), dua = n => String(n).padStart(2, '0');
      const cap = `${d.getFullYear()}${dua(d.getMonth() + 1)}${dua(d.getDate())}-${dua(d.getHours())}${dua(d.getMinutes())}`;
      const slug = String(cfg.app.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tilik';
      const nama = `${slug}-sandaran-${cap}.json`;
      const isi = { ...await store.dump(), _meta: { app: cfg.app.name, tarikh: d.toISOString() } };
      const url = URL.createObjectURL(new Blob([JSON.stringify(isi, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = nama;
      document.body.append(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 60000);
      msg.textContent = 'Sandaran dimuat turun: ' + nama;
    };
    el.querySelector('input').onchange = async e => {
      const input = e.target, f = input.files[0]; input.value = '';
      if (!f) return;
      if (!confirm('Pulihkan sandaran? Rekod sedia ada dengan ID sama akan ditimpa. Rekod lain tidak dipadam.')) return;
      msg.textContent = 'Memulihkan ' + f.name + '…';
      try {
        let d;
        try { d = JSON.parse(await f.text()); }
        catch { throw new Error('Fail bukan JSON yang sah.'); }
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Format sandaran tidak sah.');
        const senarai = Object.keys(d).filter(k => Array.isArray(d[k]));
        if (!senarai.length) throw new Error('Tiada senarai data dalam fail sandaran.');
        await store.load(d);
        const jumlah = senarai.reduce((n, k) => n + d[k].length, 0);
        await beritahu(`<h2>Sandaran dipulihkan</h2><p><b>${jumlah}</b> rekod daripada ${senarai.length} senarai dipulihkan.</p><p class="hint">Rekod sedia ada digabung; tiada rekod dipadam.</p>`);
        reload();
      } catch (err) {
        msg.textContent = '';
        await beritahu(`<h2>Pulihkan gagal</h2><p class="err">${esc(err.message)}</p><p class="hint">Pilih fail sandaran JSON yang dimuat turun oleh TILIK 27.</p>`);
      }
    };
  }
};

// Halaman khusus yang mempunyai fail JS sendiri.
REG.setting = setting;
REG.chatbot = chatbot;
REG.aduan = aduan;
REG.memo = memo;
REG['alat-masa'] = alatMasa;
REG['waktu-solat'] = waktuSolat;

export async function mount(root, ctx) {
  for (const el of root.querySelectorAll('[data-text]')) el.textContent = get(ctx.cfg, el.dataset.text);
  for (const el of root.querySelectorAll('[data-c]')) { const c = REG[el.dataset.c]; if (c) await c(el, ctx); else el.innerHTML = `<p class="err">Komponen "${esc(el.dataset.c)}" tidak wujud.</p>`; }
}
