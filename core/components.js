// Pendaftaran komponen. Elemen HTML: <div data-c="nama" ...>. Tambah komponen baharu dalam REG.
import { bacaFail, susunBaris, gabungRekod } from './import.js';
import { get, esc, ask, beritahu, formatCap } from './util.js';
import { analisisData } from './analisis.js';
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
      if (a === 'del' && confirm('Padam rekod ini? Rekod dipindahkan ke tong kitar semula dan boleh dipulihkan dari halaman Data.')) { await store.put(key, { ...rec, dipadamPada: new Date().toISOString() }); reload(); }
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
      F.innerHTML = I.domains.map(d => `<fieldset><legend>${esc(d.name)}</legend>${d.items.map(t => `<div class="item"><p>${esc(t.text)}</p>${t.rubric ? `<p class="hint">${esc(Object.entries(t.rubric).sort((a, b) => Number(a[0]) - Number(b[0])).map(([k, v]) => `${k}: ${v}`).join(' · '))}</p>` : ''}<div class="row" role="group" aria-label="${esc(t.text)}">${Array.from({ length: I.maxScore + 1 }, (_, n) => `<button type="button" class="btn sc" data-code="${t.code}" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>`).join('')}</fieldset>`).join('') +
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
  async report(el, ctx) {
    const { store, cfg } = ctx;
    const rows = (await store.all('cerapan')).filter(r => r.status === 'selesai').sort((a, b) => String(a.guru ?? '').localeCompare(String(b.guru ?? ''), 'ms', { numeric: true, sensitivity: 'base' }));
    const slug = () => String(cfg.app.school || cfg.app.name || 'tilik').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tilik';
    const cap = () => { const d = new Date(), dua = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${dua(d.getMonth() + 1)}${dua(d.getDate())}`; };
    const docHtml = (tajuk, badan) => `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(tajuk)}</title><style>body{font-family:Calibri,Arial,sans-serif}table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #999;padding:6px 10px;text-align:left}.sign{margin-top:32px}</style></head><body>${badan}</body></html>`;
    const muatTurun = (html, nama) => {
      const url = URL.createObjectURL(new Blob(['\ufeff' + html], { type: 'application/msword' }));
      const a = document.createElement('a');
      a.href = url; a.download = nama;
      document.body.append(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 60000);
    };
    const muatWordSatu = r => {
      const t = document.querySelector('template[data-tpl]').innerHTML;
      const badan = t.replace(/\{\{([\w.]+)\}\}/g, (_, k) => esc(k.includes('.') ? get(cfg, k) : r[k]));
      muatTurun(docHtml(`Laporan cerapan ${r.guru || ''}`, badan), `${slug()}-laporan-${String(r.guru || 'cerapan').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${cap()}.doc`);
    };
    const muatWordSemua = async () => {
      const a = await analisisData(ctx);
      const baris = rows.map(r => `<tr><td>${esc(r.guru)}</td><td>${esc(r.kitaran)}</td><td>${esc(r.pencerap)}</td><td>${esc(r.tarikh)}</td><td>${esc(r.peratus)}%</td><td>${esc(r.band)}</td><td>${esc(r.catatan).replace(/\n/g, '<br>')}</td></tr>`).join('');
      const ring = [
        `<h1>${esc(cfg.app.name)}: Laporan Cerapan PdP</h1>`,
        `<p>${esc(cfg.app.school)} · Sesi ${esc(cfg.app.year)} · Dijana ${esc(new Date().toLocaleDateString('ms-MY'))}</p>`,
        `<p>Guru: ${a.guru.length} · Pencerap: ${a.pencerap.length} · Cerapan selesai: ${a.selesaiBil} daripada ${a.dijangka} (${a.peratusSiap}%) · Purata skor: ${a.purata}%${a.bandPurata ? ` (${esc(a.bandPurata)})` : ''} · Tertunggak: ${a.lewat.length} · Tanpa tarikh: ${a.tanpaTarikh.length}</p>`,
        '<h2>Kemajuan mengikut kitaran</h2>',
        `<table><tr><th>Kitaran</th><th>Selesai</th><th>Peratus</th><th>Purata</th></tr>${a.kitaran.map(k => `<tr><td>${esc(k.nama)}</td><td>${k.selesai}/${k.dijangka}</td><td>${k.pc}%</td><td>${k.purata}%</td></tr>`).join('')}</table>`,
        '<h2>Kemajuan mengikut panitia</h2>',
        `<table><tr><th>Panitia</th><th>Guru</th><th>Selesai</th><th>Peratus</th></tr>${a.panitia.map(p => `<tr><td>${esc(p.nama)}</td><td>${p.guru}</td><td>${p.selesai}/${p.dijangka}</td><td>${p.pc}%</td></tr>`).join('')}</table>`,
        '<h2>Semua cerapan selesai</h2>',
        `<table><tr><th>Guru</th><th>Kitaran</th><th>Pencerap</th><th>Tarikh</th><th>Skor</th><th>Band</th><th>Catatan dan cadangan</th></tr>${baris}</table>`
      ].join('');
      muatTurun(docHtml('Laporan cerapan PdP', ring), `${slug()}-laporan-semua-${cap()}.doc`);
    };
    el.innerHTML = rows.length
      ? `<div class="row" style="margin-bottom:var(--s3)"><button class="btn" data-act="word">Muat turun Word (semua)</button></div><p class="hint">Tekan Cetak untuk jana laporan sehelai, atau Word untuk fail yang boleh disunting.</p><ul class="list">${rows.map(r => `<li><span><b>${esc(r.guru)}</b> ${esc(r.kitaran)} ${r.peratus}% ${esc(r.band)}</span><span class="row"><button class="btn sm ghost" data-word="${r.id}">Word</button><button class="btn sm" data-id="${r.id}">Cetak</button></span></li>`).join('')}</ul>`
      : '<p class="empty">Tiada cerapan selesai. Selesaikan cerapan pada halaman Cerapan.</p>';
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.act === 'word') { muatWordSemua().catch(() => {}); return; }
      if (b.dataset.word) { const r = rows.find(x => x.id === b.dataset.word); if (r) muatWordSatu(r); return; }
      const r = rows.find(x => x.id === b.dataset.id);
      if (!r) return;
      const t = document.querySelector('template[data-tpl]').innerHTML, P = document.getElementById('print');
      P.innerHTML = t.replace(/\{\{([\w.]+)\}\}/g, (_, k) => esc(k.includes('.') ? get(cfg, k) : r[k])); P.hidden = false; print(); P.hidden = true;
    };
  },
  async backup(el, { store, cfg }) {
    const KUNCI_SANDARAN = 'tilik.sandaran.terakhir';
    const bacaSandaran = () => {
      try { const t = Date.parse(localStorage.getItem(KUNCI_SANDARAN) || ''); return Number.isFinite(t) ? t : 0; } catch { return 0; }
    };
    const tandaSandaran = masa => { try { localStorage.setItem(KUNCI_SANDARAN, new Date(masa).toISOString()); } catch { /* storan disekat */ } };
    el.innerHTML = '<p class="hint sandaran-status" role="status"></p><div class="row"><button class="btn" data-act="out">Muat turun sandaran</button><label class="btn ghost">Pulihkan fail<input type="file" accept=".json,application/json" hidden></label></div><p class="hint">Fail JSON. Pulihkan menggabung rekod; tiada data dipadam.</p><p class="hint msg" role="status"></p>';
    const msg = el.querySelector('.msg');
    const statusEl = el.querySelector('.sandaran-status');
    const kemasStatus = () => {
      const t = bacaSandaran();
      if (!t) {
        statusEl.textContent = 'Belum ada sandaran dibuat pada peranti ini. Muat turun sandaran dan simpan fail di tempat selamat.';
        statusEl.className = 'hint sandaran-status msg err';
        return;
      }
      const hari = Math.floor((Date.now() - t) / 86400000);
      const bila = new Date(t).toLocaleString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      statusEl.textContent = hari >= 30
        ? `Sandaran terakhir: ${bila} (${hari} hari lalu). Sudah lama tidak bersandar — muat turun sandaran baharu.`
        : `Sandaran terakhir: ${bila}.`;
      statusEl.className = hari >= 30 ? 'hint sandaran-status msg err' : 'hint sandaran-status msg ok';
    };
    kemasStatus();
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
      tandaSandaran(d.getTime());
      kemasStatus();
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
        const metaT = Date.parse(d._meta?.tarikh || '');
        tandaSandaran(Number.isFinite(metaT) ? metaT : Date.now());
        kemasStatus();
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

const barAnalisis = (label, nilai, jumlah, kanan) => {
  const pc = jumlah ? Math.min(100, Math.round((Number(nilai) || 0) / jumlah * 100)) : 0;
  return `<div class="analisis-baris"><span class="analisis-label">${esc(label)}</span><span class="analisis-track"><span class="analisis-fill" style="width:${pc}%"></span></span><span class="analisis-nilai">${esc(kanan)}</span></div>`;
};

REG.tindakan = async (el, ctx) => {
  const a = await analisisData(ctx);
  let tajuk, teks, pautan, labelBtn;
  if (!a.guru.length) {
    tajuk = 'Mulakan dengan senarai guru';
    teks = 'Tambah guru dan pencerap pada halaman Data, kemudian jana jadual cerapan.';
    pautan = 'data'; labelBtn = 'Buka halaman Data';
  } else if (a.lewat.length) {
    tajuk = `${a.lewat.length} cerapan tertunggak`;
    teks = 'Semak jadual dan tetapkan tarikh baharu atau selesaikan cerapan yang tertunggak.';
    pautan = 'jadual'; labelBtn = 'Buka halaman Jadual';
  } else if (a.belum > 0) {
    tajuk = `${a.belum} cerapan belum selesai`;
    teks = a.akan.length
      ? `${a.akan.length} cerapan berjadual akan datang. Teruskan pemarkahan pada halaman Cerapan.`
      : 'Tetapkan tarikh pada halaman Jadual, kemudian isi skor pada halaman Cerapan.';
    pautan = a.akan.length ? 'cerapan' : 'jadual'; labelBtn = a.akan.length ? 'Buka halaman Cerapan' : 'Buka halaman Jadual';
  } else if (a.dijangka && a.selesaiBil >= a.dijangka) {
    tajuk = 'Semua cerapan selesai';
    teks = `Tahniah — kesemua ${a.dijangka} cerapan telah selesai dengan purata ${a.purata}%. Cetak atau muat turun laporan untuk rekod rasmi.`;
    pautan = 'laporan'; labelBtn = 'Buka halaman Laporan';
  } else {
    tajuk = 'Keadaan cerapan baik';
    teks = `${a.selesaiBil} daripada ${a.dijangka} cerapan selesai (${a.peratusSiap}%). Purata skor ${a.purata}%.`;
    pautan = 'laporan'; labelBtn = 'Buka halaman Laporan';
  }
  el.innerHTML = `<p class="eyebrow">Tindakan seterusnya</p><h2>${esc(tajuk)}</h2><p>${esc(teks)}</p><a class="btn" href="#/${pautan}">${esc(labelBtn)}</a>`;
};

REG['papan-analisis'] = async (el, ctx) => {
  const a = await analisisData(ctx);
  if (!a.guru.length) {
    el.innerHTML = '<h2>Analisis cerapan</h2><p class="hint">Belum ada data guru. Analisis akan dipaparkan selepas guru, pencerap dan jadual cerapan ditambah.</p>';
    return;
  }
  const bahagian = ['<h2>Analisis cerapan</h2>'];
  if (a.kitaran.length) {
    bahagian.push('<h3>Kemajuan kitaran</h3>');
    for (const k of a.kitaran) bahagian.push(barAnalisis(k.nama, k.selesai, k.dijangka, `${k.selesai}/${k.dijangka} (${k.pc}%)`));
  }
  if (a.panitia.length) {
    bahagian.push('<h3>Kemajuan panitia</h3>');
    for (const p of a.panitia) bahagian.push(barAnalisis(`${p.nama} · ${p.guru} guru`, p.selesai, p.dijangka, `${p.selesai}/${p.dijangka} (${p.pc}%)`));
  }
  bahagian.push('<h3>Taburan band</h3>');
  if (a.selesaiBil && a.bands.length) {
    a.bands.forEach((b, i) => bahagian.push(barAnalisis(b.label, a.bandKira[i], a.jumlahBand || a.selesaiBil, String(a.bandKira[i]))));
  } else {
    bahagian.push('<p class="hint">Belum ada cerapan selesai untuk taburan band.</p>');
  }
  if (a.liputan.length) {
    bahagian.push('<h3>Liputan data</h3>');
    for (const l of a.liputan) bahagian.push(barAnalisis(l.label, l.n, l.total, `${l.n}/${l.total}`));
  }
  bahagian.push('<h3>Cerapan selesai terkini</h3>');
  if (a.terkini.length) {
    bahagian.push(`<ul class="list">${a.terkini.slice(0, 5).map(r => `<li><span><b>${esc(r.guru)}</b> ${esc(r.kitaran)}</span><span>${esc(r.peratus != null ? `${r.peratus}%` : '')} ${esc(String(r.tarikh || '').slice(0, 10))}</span></li>`).join('')}</ul>`);
  } else {
    bahagian.push('<p class="hint">Belum ada cerapan selesai.</p>');
  }
  el.innerHTML = bahagian.join('');
};

REG['log-aktiviti'] = async (el, ctx) => {
  const rows = (await ctx.store.semua('audit').catch(() => []) || [])
    .slice().sort((a, b) => String(b.masa || '').localeCompare(String(a.masa || ''))).slice(0, 20);
  el.innerHTML = rows.length
    ? `<ul class="list">${rows.map(r => `<li><span><b>${esc(ctx.ent?.[r.entiti]?.label || r.entiti)}</b> ${esc(r.ringkasan || '')}</span><span>${esc(formatCap(r.masa))}</span></li>`).join('')}</ul><p class="hint">Menunjukkan 20 entri terkini pada peranti ini.</p>`
    : '<p class="empty">Belum ada aktiviti direkodkan. Perubahan melalui aplikasi akan muncul di sini.</p>';
};

REG.tong = async (el, ctx) => {
  const { store, ent } = ctx;
  const senarai = [];
  for (const [key, def] of Object.entries(ent || {})) {
    const rows = (await store.semua(key).catch(() => [])).filter(r => r.dipadamPada);
    const medan = (def?.fields || []).find(f => f.type !== 'foto');
    for (const rec of rows) {
      senarai.push({ key, label: def?.label || key, tajuk: medan ? String(rec[medan.key] ?? '—') : String(rec.id || '—'), rec });
    }
  }
  if (!senarai.length) {
    el.innerHTML = '<p class="empty">Tong kitar semula kosong. Rekod yang dipadam melalui butang Padam akan muncul di sini dan boleh dipulihkan.</p>';
    return;
  }
  el.innerHTML = `<ul class="list">${senarai.map((x, i) => `<li><span><b>${esc(x.label)}:</b> ${esc(x.tajuk)}<br><small class="hint" style="margin:0">Dipadam ${esc(formatCap(x.rec.dipadamPada))}</small></span><span class="row"><button class="btn sm ghost" type="button" data-tong-pulih="${i}">Pulihkan</button><button class="btn sm danger" type="button" data-tong-buang="${i}">Padam kekal</button></span></li>`).join('')}</ul><p class="hint">Pulihkan mengembalikan rekod ke senarai asal. Padam kekal membuangnya buat selama-lamanya.</p>`;
  el.onclick = async e => {
    const pulih = e.target.closest('[data-tong-pulih]');
    const buang = e.target.closest('[data-tong-buang]');
    const btn = pulih || buang;
    if (!btn) return;
    const x = senarai[Number(btn.dataset.tongPulih ?? btn.dataset.tongBuang)];
    if (!x) return;
    if (pulih) {
      const { dipadamPada, ...rec } = x.rec;
      await store.put(x.key, rec);
      reload();
    } else if (confirm('Padam kekal rekod ini? Tindakan ini tidak boleh dibatalkan.')) {
      await store.del(x.key, x.rec.id);
      reload();
    }
  };
};

export async function mount(root, ctx) {
  for (const el of root.querySelectorAll('[data-text]')) el.textContent = get(ctx.cfg, el.dataset.text);
  for (const el of root.querySelectorAll('[data-c]')) { const c = REG[el.dataset.c]; if (c) await c(el, ctx); else el.innerHTML = `<p class="err">Komponen "${esc(el.dataset.c)}" tidak wujud.</p>`; }
}
