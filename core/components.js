// Pendaftaran komponen. Elemen HTML: <div data-c="nama" ...>. Tambah komponen baharu dalam REG.
export const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reload = () => window.tilikReload();
function ask(html) { // dialog generik, pulangkan FormData atau null
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog">${html}<div class="row"><button class="btn" value="ok">Simpan</button><button class="btn ghost" value="x" formnovalidate>Batal</button></div></form>`;
    d.onclose = () => { res(d.returnValue === 'ok' ? Object.fromEntries(new FormData(d.querySelector('form'))) : null); d.remove(); };
    document.body.append(d); d.showModal();
  });
}
async function options(f, ctx) {
  const o = f.options; if (Array.isArray(o)) return o;
  if (o?.startsWith('cfg:')) return get(ctx.cfg, o.slice(4));
  if (o?.startsWith('ref:')) { const [e, k] = o.slice(4).split('.'); return (await ctx.store.all(e)).map(r => r[k]); }
  return [];
}
async function formHtml(s, rec, ctx) {
  let h = '';
  for (const f of s.fields) {
    const v = esc(rec[f.key] ?? ''), req = f.required ? 'required' : '';
    h += `<label>${esc(f.label)}`;
    if (f.type === 'select') h += `<select name="${f.key}" ${req}><option value=""></option>${(await options(f, ctx)).map(x => `<option ${x === rec[f.key] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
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
    const rows = await store.all(key);
    el.innerHTML = `<div class="bar"><h2>${esc(s.label)}</h2><div class="row">${s.import ? '<button class="btn ghost" data-act="paste">Tampal senarai</button>' : ''}<button class="btn" data-act="add">Tambah</button></div></div>` +
      (rows.length ? `<div class="scroll"><table><thead><tr>${s.fields.map(f => `<th>${esc(f.label)}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r => `<tr>${s.fields.map(f => `<td>${esc(r[f.key])}</td>`).join('')}<td class="act"><button class="btn sm ghost" data-act="edit" data-id="${r.id}">Ubah</button><button class="btn sm danger" data-act="del" data-id="${r.id}">Padam</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${esc(s.empty || 'Tiada rekod.')}</p>`);
    el.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.act, rec = rows.find(r => r.id === b.dataset.id) || {};
      if (a === 'add' || a === 'edit') { const d = await ask(`<h2>${a === 'add' ? 'Tambah' : 'Ubah'} ${esc(s.label)}</h2>` + await formHtml(s, rec, ctx)); if (d) { await store.put(key, { ...rec, ...d }); reload(); } }
      if (a === 'del' && confirm('Padam rekod ini?')) { await store.del(key, rec.id); reload(); }
      if (a === 'paste') { const d = await ask(`<h2>Tampal senarai ${esc(s.label)}</h2><label>Satu nama setiap baris<textarea name="t" rows="8" required></textarea></label>`); if (d) { for (const n of d.t.split('\n').map(x => x.trim()).filter(Boolean)) await store.put(key, { [s.fields[0].key]: n }); reload(); } }
    };
  },
  async scheduler(el, { store, cfg }) {
    el.innerHTML = '<button class="btn" data-act="gen">Jana jadual</button> <span class="msg" role="status"></span>';
    el.onclick = async () => {
      const g = await store.all('guru'), p = await store.all('pencerap'), have = await store.all('cerapan'); let n = 0;
      if (!g.length) { el.querySelector('.msg').textContent = 'Tambah guru dahulu pada halaman Data.'; return; }
      for (const k of cfg.cycles) g.forEach(async (t, i) => { if (have.some(h => h.guru === t.nama && h.kitaran === k)) return; n++; await store.put('cerapan', { guru: t.nama, kitaran: k, pencerap: p.length ? p[i % p.length].nama : '', tarikh: '', status: 'dirancang' }); });
      setTimeout(() => { el.querySelector('.msg').textContent = n + ' rekod dijana.'; reload(); }, 400);
    };
  },
  async scorer(el, { store, cfg, j }) {
    const recs = (await store.all('cerapan')).filter(r => r.status !== 'selesai'), ins = await j('config/instruments/index.json');
    if (!recs.length) { el.innerHTML = '<p class="empty">Tiada cerapan menunggu. Jana jadual dahulu.</p>'; return; }
    el.innerHTML = `<label>Cerapan<select id="sr">${recs.map(r => `<option value="${r.id}">${esc(r.guru)} · ${esc(r.kitaran)}</option>`).join('')}</select></label>
      <label>Instrumen<select id="si">${ins.map(i => `<option value="${i.id}" ${i.id === cfg.defaultInstrument ? 'selected' : ''}>${esc(i.label)}</option>`).join('')}</select></label><div id="form"></div>`;
    const draw = async () => {
      const def = ins.find(i => i.id === el.querySelector('#si').value), I = await j(def.file), sc = {}, F = el.querySelector('#form');
      const calc = () => { let a = 0, m = 0; I.domains.forEach(d => d.items.forEach(t => { if (sc[t.code] != null) { a += sc[t.code] * t.weight; } m += I.maxScore * t.weight; }));
        const pc = m ? Math.round(a / m * 100) : 0; return { pc, band: (I.bands.find(b => pc >= b.min) || {}).label || '' }; };
      F.innerHTML = I.domains.map(d => `<fieldset><legend>${esc(d.name)}</legend>${d.items.map(t => `<div class="item"><p>${esc(t.text)}</p><div class="row" role="group" aria-label="${esc(t.text)}">${Array.from({ length: I.maxScore + 1 }, (_, n) => `<button type="button" class="btn sc" data-code="${t.code}" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>`).join('')}</fieldset>`).join('') +
        `<p class="result" role="status"></p><label>Catatan dan cadangan<textarea id="ct" rows="4"></textarea></label><button class="btn" id="save">Simpan cerapan</button>`;
      const show = () => { const r = calc(); F.querySelector('.result').textContent = `Skor: ${r.pc}% ${r.band}`; };
      F.onclick = async e => {
        const b = e.target.closest('.sc');
        if (b) { sc[b.dataset.code] = +b.dataset.n; F.querySelectorAll(`[data-code="${b.dataset.code}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); show(); }
        if (e.target.id === 'save') { const r = calc(), rec = recs.find(x => x.id === el.querySelector('#sr').value); await store.put('cerapan', { ...rec, skor: sc, peratus: r.pc, band: r.band, instrumen: I.id, catatan: F.querySelector('#ct').value, status: 'selesai' }); reload(); }
      }; show();
    };
    el.querySelector('#si').onchange = draw; draw();
  },
  async report(el, { store, cfg }) {
    const rows = (await store.all('cerapan')).filter(r => r.status === 'selesai');
    el.innerHTML = rows.length ? `<ul class="list">${rows.map(r => `<li><span><b>${esc(r.guru)}</b> ${esc(r.kitaran)} ${r.peratus}% ${esc(r.band)}</span><button class="btn sm" data-id="${r.id}">Cetak</button></li>`).join('')}</ul>` : '<p class="empty">Tiada cerapan selesai.</p>';
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const r = rows.find(x => x.id === b.dataset.id);
      const t = document.querySelector('template[data-tpl]').innerHTML, P = document.getElementById('print');
      P.innerHTML = t.replace(/\{\{([\w.]+)\}\}/g, (_, k) => esc(k.includes('.') ? get(cfg, k) : r[k])); P.hidden = false; print(); P.hidden = true;
    };
  },
  backup(el, { store }) {
    el.innerHTML = '<div class="row"><button class="btn" data-act="out">Muat turun sandaran</button><label class="btn ghost">Pulihkan fail<input type="file" accept=".json" hidden></label></div>';
    el.onclick = async e => { if (e.target.dataset.act === 'out') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await store.dump())])); a.download = 'tilik27-sandaran.json'; a.click(); } };
    el.querySelector('input').onchange = async e => { await store.load(JSON.parse(await e.target.files[0].text())); reload(); };
  }
};
export async function mount(root, ctx) {
  for (const el of root.querySelectorAll('[data-text]')) el.textContent = get(ctx.cfg, el.dataset.text);
  for (const el of root.querySelectorAll('[data-c]')) { const c = REG[el.dataset.c]; if (c) await c(el, ctx); else el.innerHTML = `<p class="err">Komponen "${esc(el.dataset.c)}" tidak wujud.</p>`; }
}
