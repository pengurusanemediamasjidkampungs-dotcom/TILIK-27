// Memo peribadi dengan senarai semak bercap masa.
// Rekod disimpan dalam IndexedDB (store: memo, memoItem) dan tidak dipadam
// oleh komponen lain. Semua cap masa menggunakan ISO 8601.
import { esc, ask, formatCap } from './util.js';

const hariIniIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const labelTarikh = nilai => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(nilai || ''));
  if (!m) return '';
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('ms-MY', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

const borangMemo = (m = {}) => `<h2>${m.id ? 'Ubah memo' : 'Memo baharu'}</h2>
  <label>Tajuk<input name="tajuk" maxlength="120" required value="${esc(m.tajuk || '')}" placeholder="Contoh: Hantar laporan panitia"></label>
  <label>Tarikh sasaran<input name="tarikh" type="date" value="${esc(m.tarikh || '')}"></label>
  <label>Catatan<textarea name="butiran" rows="4" maxlength="1000" placeholder="Butiran pilihan…">${esc(m.butiran || '')}</textarea></label>`;

const itemHtml = it => {
  const selesai = it.selesai === true || it.selesai === 'ya';
  const cap = `Ditambah ${formatCap(it.dicipta)}` +
    (selesai && it.selesaiPada ? ` · Selesai ${formatCap(it.selesaiPada)}` : '');
  return `<li class="memo-item${selesai ? ' done' : ''}" data-memo-item-id="${esc(it.id)}">
    <div class="memo-item-top">
      <label class="memo-check">
        <input type="checkbox" data-memo-check ${selesai ? 'checked' : ''}>
        <span>${esc(it.teks)}</span>
      </label>
      <button class="memo-del" type="button" data-memo-item-del aria-label="Padam item ${esc(it.teks)}" title="Padam item">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </div>
    <small class="memo-stamp">${esc(cap)}</small>
  </li>`;
};

export async function memo(el, { store, ent }) {
  const label = ent?.memo?.label || 'Memo';
  const kosong = ent?.memo?.empty || 'Tiada memo. Tekan Tambah memo untuk mula.';
  let itemById = new Map();
  let fokus = '';
  let fokusSemak = '';

  const simpanItem = async (id, patch) => {
    const lama = itemById.get(id);
    if (!lama) return;
    const baharu = { ...lama, ...patch };
    await store.put('memoItem', baharu);
    itemById.set(baharu.id, baharu);
  };

  const render = async () => {
    const [memos, items] = await Promise.all([store.all('memo'), store.all('memoItem')]);
    itemById = new Map(items.map(i => [i.id, i]));

    const peta = new Map();
    for (const it of items) {
      if (!peta.has(it.memoId)) peta.set(it.memoId, []);
      peta.get(it.memoId).push(it);
    }
    for (const senarai of peta.values()) {
      senarai.sort((a, b) => String(a.dicipta || '').localeCompare(String(b.dicipta || '')));
    }

    const hari = hariIniIso();
    const selesaiMemo = m => {
      const senarai = peta.get(m.id) || [];
      return senarai.length > 0 && senarai.every(i => i.selesai === true || i.selesai === 'ya');
    };
    memos.sort((a, b) => {
      const sa = selesaiMemo(a) ? 1 : 0, sb = selesaiMemo(b) ? 1 : 0;
      if (sa !== sb) return sa - sb;
      const ta = a.tarikh || '9999-12-31', tb = b.tarikh || '9999-12-31';
      return ta.localeCompare(tb) || String(b.dicipta || '').localeCompare(String(a.dicipta || ''));
    });

    const kad = m => {
      const senarai = peta.get(m.id) || [];
      const selesai = selesaiMemo(m);
      const bil = senarai.filter(i => i.selesai === true || i.selesai === 'ya').length;
      const lewat = Boolean(m.tarikh) && m.tarikh < hari && !selesai;
      return `<article class="memo${selesai ? ' done' : ''}" data-memo-id="${esc(m.id)}">
        <div class="memo-top">
          <div class="memo-title">
            <h3>${esc(m.tajuk || 'Tanpa tajuk')}</h3>
            <p class="memo-meta">Dicipta ${esc(formatCap(m.dicipta))}${m.tarikh ? ` · Sasaran ${esc(labelTarikh(m.tarikh))}` : ''}</p>
          </div>
          <div class="memo-badges">
            ${selesai ? '<span class="badge ok">Selesai</span>' : (lewat ? '<span class="badge danger">Lewat</span>' : '')}
            ${senarai.length ? `<span class="badge">${bil}/${senarai.length}</span>` : ''}
          </div>
        </div>
        ${m.butiran ? `<p class="memo-note">${esc(m.butiran)}</p>` : ''}
        <ul class="memo-items">
          ${senarai.length ? senarai.map(itemHtml).join('') : '<li class="memo-kosong">Belum ada item semakan.</li>'}
        </ul>
        <form class="memo-additem" data-memo-item-form>
          <label class="sr-only" for="item-${esc(m.id)}">Item semakan baharu</label>
          <input id="item-${esc(m.id)}" name="teks" maxlength="200" placeholder="Tambah item semakan…" required autocomplete="off">
          <button class="btn sm" type="submit">Tambah</button>
        </form>
        <div class="memo-act">
          <button class="btn ghost sm" type="button" data-memo-edit>Ubah</button>
          <button class="btn danger sm" type="button" data-memo-del>Padam</button>
        </div>
      </article>`;
    };

    el.innerHTML = `<div class="memo-head">
      <div><p class="eyebrow">Catatan peribadi</p><h2>${esc(label)}</h2></div>
      <div class="memo-head-act">
        <span class="badge" data-memo-jumlah>${memos.length} memo</span>
        <button class="btn sm" type="button" data-memo-add>Tambah memo</button>
      </div>
    </div>
    <p class="hint">Senarai semak dengan cap masa. Semua catatan disimpan pada peranti ini.</p>
    ${memos.length ? `<div class="memo-set">${memos.map(kad).join('')}</div>` : `<p class="empty">${esc(kosong)}</p>`}`;

    if (fokus) {
      const artikel = [...el.querySelectorAll('[data-memo-id]')].find(a => a.dataset.memoId === fokus);
      artikel?.querySelector('input[name="teks"]')?.focus();
      fokus = '';
    }
    if (fokusSemak) {
      const li = [...el.querySelectorAll('[data-memo-item-id]')].find(x => x.dataset.memoItemId === fokusSemak);
      li?.querySelector('[data-memo-check]')?.focus({ preventScroll: true });
      fokusSemak = '';
    }
  };

  el.addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.matches('[data-memo-add]')) {
      const d = await ask(borangMemo());
      if (!d) return;
      const tajuk = String(d.tajuk || '').trim();
      if (!tajuk) return;
      const now = new Date().toISOString();
      await store.put('memo', {
        tajuk,
        tarikh: String(d.tarikh || ''),
        butiran: String(d.butiran || '').trim(),
        dicipta: now,
        dikemas: now
      });
      await render();
      return;
    }

    const artikel = btn.closest('[data-memo-id]');
    if (!artikel) return;
    const id = artikel.dataset.memoId;

    if (btn.matches('[data-memo-edit]')) {
      const semua = await store.all('memo');
      const rec = semua.find(m => m.id === id);
      if (!rec) return;
      const d = await ask(borangMemo(rec));
      if (!d) return;
      const tajuk = String(d.tajuk || '').trim();
      if (!tajuk) return;
      await store.put('memo', {
        ...rec,
        tajuk,
        tarikh: String(d.tarikh || ''),
        butiran: String(d.butiran || '').trim(),
        dikemas: new Date().toISOString()
      });
      await render();
      return;
    }

    if (btn.matches('[data-memo-del]')) {
      const rec = (await store.all('memo')).find(m => m.id === id);
      if (!rec || !confirm(`Padam memo "${rec.tajuk}" dan semua item semakannya?`)) return;
      const semuaItem = await store.all('memoItem');
      for (const it of semuaItem.filter(x => x.memoId === id)) await store.del('memoItem', it.id);
      await store.del('memo', id);
      await render();
      return;
    }

    if (btn.matches('[data-memo-item-del]')) {
      const li = btn.closest('[data-memo-item-id]');
      if (!li) return;
      const it = itemById.get(li.dataset.memoItemId);
      if (!it || !confirm('Padam item semakan ini?')) return;
      await store.del('memoItem', it.id);
      fokus = artikel.dataset.memoId;
      await render();
    }
  });

  el.addEventListener('change', async e => {
    const cb = e.target.closest('[data-memo-check]');
    if (!cb) return;
    const li = cb.closest('[data-memo-item-id]');
    if (!li) return;
    const it = itemById.get(li.dataset.memoItemId);
    if (!it) return;
    await simpanItem(it.id, {
      selesai: cb.checked,
      selesaiPada: cb.checked ? new Date().toISOString() : ''
    });
    fokusSemak = it.id;
    await render();
  });

  el.addEventListener('submit', async e => {
    const form = e.target.closest('[data-memo-item-form]');
    if (!form) return;
    e.preventDefault();
    const artikel = form.closest('[data-memo-id]');
    const input = form.elements.teks;
    const teks = String(input?.value || '').trim();
    if (!artikel || !teks) return;
    await store.put('memoItem', {
      memoId: artikel.dataset.memoId,
      teks,
      selesai: false,
      dicipta: new Date().toISOString(),
      selesaiPada: ''
    });
    fokus = artikel.dataset.memoId;
    await render();
  });

  await render();
}
