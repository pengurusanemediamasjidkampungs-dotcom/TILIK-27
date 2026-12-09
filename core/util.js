// Utiliti kecil yang dikongsi oleh komponen dan halaman.
// Tiada data sistem di sini; hanya helper HTML dan dialog.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);

export function ask(html) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog">${html}<div class="row"><button class="btn" value="ok">Simpan</button><button class="btn ghost" value="x" formnovalidate>Batal</button></div></form>`;
    d.onclose = () => {
      res(d.returnValue === 'ok' ? Object.fromEntries(new FormData(d.querySelector('form'))) : null);
      d.remove();
    };
    document.body.append(d);
    d.showModal();
  });
}

export function beritahu(html) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog">${html}<div class="row"><button class="btn" value="tutup">Tutup</button></div></form>`;
    d.onclose = () => { res(); d.remove(); };
    document.body.append(d);
    d.showModal();
  });
}

export const inisial = nama => String(nama || '?').trim().split(/\s+/)
  .map(x => x[0] || '').join('').slice(0, 2).toUpperCase();

export const pilihanHtml = (arr, cur) => (Array.isArray(arr) ? arr : [])
  .map(v => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(v)}</option>`)
  .join('');

export function formatCap(nilai) {
  const d = new Date(nilai);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ms-MY', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
