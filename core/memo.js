// Memo peribadi gaya senarai semak ringkas (Google Keep).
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

// Cap masa padat: tahun hanya dipaparkan jika berbeza daripada tahun semasa.
const capRingkas = nilai => {
  const d = new Date(nilai);
  if (Number.isNaN(d.getTime())) return '—';
  const tarikh = d.toLocaleDateString('ms-MY', {
    day: 'numeric', month: 'short',
    ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' })
  });
  const masa = d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  return `${tarikh}, ${masa}`;
};

const selesaiItem = it => it.selesai === true || it.selesai === 'ya';
const ikon = (isi, saiz = 20) => `<svg viewBox="0 0 24 24" width="${saiz}" height="${saiz}" aria-hidden="true" focusable="false">${isi}</svg>`;
const IKON = {
  ubah: ikon('<path d="M4 20h4L19 9l-4-4L4 16v4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m13.5 6.5 4 4" fill="none" stroke="currentColor" stroke-width="2"/>'),
  padam: ikon('<path d="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  buang: ikon('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', 18),
  tambah: ikon('<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')
};

const borangMemo = (m = {}) => `<h2>${m.id ? 'Ubah memo' : 'Memo baharu'}</h2>
  <label>Tajuk<input name="tajuk" maxlength="120" required value="${esc(m.tajuk || '')}" placeholder="Contoh: Hantar laporan panitia"></label>
  <label>Tarikh sasaran<input name="tarikh" type="date" value="${esc(m.tarikh || '')}"></label>
  <label>Catatan<textarea name="butiran" rows="4" maxlength="1000" placeholder="Butiran pilihan…">${esc(m.butiran || '')}</textarea></label>`;

const itemHtml = it => {
  const selesai = selesaiItem(it);
  const masa = selesai && it.selesaiPada ? it.selesaiPada : it.dicipta;
  const label = selesai && it.selesaiPada ? 'Selesai' : 'Ditambah';
  const cap = masa ? `${label} ${capRingkas(masa)}` : 'Tiada cap masa';
  return `<li class="memo-item${selesai ? ' done' : ''}" data-memo-item-id="${esc(it.id)}">
    <label class="memo-check">
      <input type="checkbox" data-memo-check ${selesai ? 'checked' : ''}>
      <span class="memo-teks">${esc(it.teks)}</span>
      <small class="memo-stamp"${masa ? ` title="${esc(formatCap(masa))}"` : ''}>${esc(cap)}</small>
    </label>
    <button class="memo-x" type="button" data-memo-item-del aria-label="Padam item ${esc(it.teks)}" title="Padam item">${IKON.buang}</button>
  </li>`;
};

export async function memo(el, { store, ent }) {
  const label = ent?.memo?.label || 'Memo';
  const kosong = ent?.memo?.empty || 'Tiada memo. Tekan Tambah memo untuk mula.';
  let itemById = new Map();
  let bukaTambah = new Set();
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
      // Gaya Keep: item yang sudah ditanda turun ke bawah, susunan lain kekal.
      senarai.sort((a, b) => {
        const sa = selesaiItem(a) ? 1 : 0;
        const sb = selesaiItem(b) ? 1 : 0;
        if (sa !== sb) return sa - sb;
        return String(a.dicipta || '').localeCompare(String(b.dicipta || ''));
      });
    }

    const hari = hariIniIso();
    const selesaiMemo = m => {
      const senarai = peta.get(m.id) || [];
      return senarai.length > 0 && senarai.every(selesaiItem);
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
      const bil = senarai.filter(selesaiItem).length;
      const lewat = Boolean(m.tarikh) && m.tarikh < hari && !selesai;
      const buka = bukaTambah.has(m.id);
      const tajuk = m.tajuk || 'Tanpa tajuk';
      return `<article class="memo${selesai ? ' done' : ''}" data-memo-id="${esc(m.id)}">
        <div class="memo-top">
          <h3>${esc(tajuk)}</h3>
          <div class="memo-tools">
            <button class="memo-tool" type="button" data-memo-edit aria-label="Ubah memo ${esc(tajuk)}" title="Ubah memo">${IKON.ubah}</button>
            <button class="memo-tool" type="button" data-memo-del aria-label="Padam memo ${esc(tajuk)}" title="Padam memo">${IKON.padam}</button>
          </div>
        </div>
        <p class="memo-meta"><span${m.dicipta ? ` title="${esc(formatCap(m.dicipta))}"` : ''}>Dicipta ${esc(capRingkas(m.dicipta))}</span>${m.tarikh ? ` · Sasaran ${esc(labelTarikh(m.tarikh))}` : ''}${senarai.length ? ` · <span class="memo-kemajuan${selesai ? ' ok' : ''}">${bil}/${senarai.length} selesai</span>` : ''}${lewat ? ' · <span class="memo-lewat">Lewat</span>' : ''}</p>
        ${m.butiran ? `<p class="memo-note">${esc(m.butiran)}</p>` : ''}
        ${senarai.length ? `<ul class="memo-items">${senarai.map(itemHtml).join('')}</ul>` : ''}
        ${buka
          ? `<form class="memo-additem" data-memo-item-form>
              <label class="sr-only" for="item-${esc(m.id)}">Item semakan baharu</label>
              <input id="item-${esc(m.id)}" name="teks" maxlength="200" placeholder="Tambah item…" required autocomplete="off" enterkeyhint="done">
              <button class="memo-addgo" type="submit" aria-label="Simpan item semakan" title="Tambah item">${IKON.tambah}</button>
            </form>`
          : `<button class="memo-addtrigger" type="button" data-memo-item-open>${IKON.tambah}<span>Tambah item</span></button>`}
      </article>`;
    };

    el.innerHTML = `<div class="memo-head">
      <h2>${esc(label)}</h2>
      <button class="btn sm" type="button" data-memo-add>Tambah memo</button>
    </div>
    <p class="hint">Ketik kotak untuk tanda selesai. Memo disimpan pada peranti ini.</p>
    ${memos.length ? `<div class="memo-set">${memos.map(kad).join('')}</div>` : `<p class="empty">${esc(kosong)}</p>`}`;

    if (fokus) {
      const artikel = [...el.querySelectorAll('[data-memo-id]')].find(a => a.dataset.memoId === fokus);
      const input = artikel?.querySelector('[data-memo-item-form] input[name="teks"]');
      if (input) input.focus();
      else artikel?.querySelector('[data-memo-item-open]')?.focus({ preventScroll: true });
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

    if (btn.matches('[data-memo-item-open]')) {
      bukaTambah.add(id);
      fokus = id;
      await render();
      return;
    }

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
      bukaTambah.delete(id);
      await render();
      return;
    }

    if (btn.matches('[data-memo-item-del]')) {
      const li = btn.closest('[data-memo-item-id]');
      if (!li) return;
      const it = itemById.get(li.dataset.memoItemId);
      if (!it || !confirm('Padam item semakan ini?')) return;
      await store.del('memoItem', it.id);
      fokus = id;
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
    const id = artikel.dataset.memoId;
    await store.put('memoItem', {
      memoId: id,
      teks,
      selesai: false,
      dicipta: new Date().toISOString(),
      selesaiPada: ''
    });
    bukaTambah.add(id);
    fokus = id;
    await render();
  });

  await render();
}
