// Chatbot TILIK: jawapan tempatan daripada data sebenar, dengan mod AI pilihan.
// Sejarah perbualan disimpan pada peranti. Tiada data sekolah dalam fail ini.

import { esc, inisial, beritahu } from './util.js';
import { baca } from './identiti.js';
import { bacaAI, sediaAI, tanyaAI } from './ai.js';
import { jawabSoalan, konteksData } from './pembantu.js';
import { bukaAduanBaru } from './aduan-ui.js';
import { bacaLaluan } from './laluan.js';

const KUNCI = 'tilik.chatbot';
const MAKS = 40;

function bacaSejarah() {
  try {
    const a = JSON.parse(localStorage.getItem(KUNCI) || '[]');
    if (!Array.isArray(a)) return [];
    return a
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
      .slice(-MAKS)
      .map(m => ({ role: m.role, text: m.text.slice(0, 8000), masa: String(m.masa || ''), nota: String(m.nota || '') }));
  } catch {
    return [];
  }
}

function simpanSejarah(a) {
  try { localStorage.setItem(KUNCI, JSON.stringify(a.slice(-MAKS))); } catch { /* storan penuh */ }
}

const masaSekarang = () => new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });

export async function chatbot(el, ctx) {
  const { cfg } = ctx;
  const ident = baca(cfg);
  const ai = bacaAI();

  let conf = { welcome: '', nota: '', quick: [] };
  try {
    const data = await ctx.j('config/chatbot.json');
    if (data && typeof data === 'object') conf = { ...conf, ...data };
  } catch { /* guna teks kosong */ }

  const ganti = teks => String(teks || '')
    .replace(/\{app\}/g, cfg.app.name)
    .replace(/\{school\}/g, ident.sekolah);

  let sejarah = bacaSejarah();
  let sibuk = false;

  el.innerHTML = `<div class="chat-shell">
    <header class="chat-head">
      <div class="chat-brand">
        <span class="chat-logo">${ident.logo
          ? `<img src="${esc(ident.logo)}" alt="Logo ${esc(ident.sekolah)}">`
          : `<span aria-hidden="true">${esc(inisial(ident.sekolah || cfg.app.name))}</span>`}</span>
        <div class="chat-brand-text">
          <p class="eyebrow">Pembantu data</p>
          <h1>${esc(cfg.app.name)}</h1>
          <small>${esc(ident.sekolah)}</small>
        </div>
      </div>
      <button class="chat-close" type="button" data-tutup aria-label="Tutup chatbot" title="Tutup">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
      </button>
      <div class="chat-head-act">
        <span class="badge${sediaAI(ai) ? ' ok' : ''}" data-ai-badge>${sediaAI(ai) ? 'AI aktif' : 'Data tempatan'}</span>
        <button class="btn ghost sm" type="button" data-lapor>Lapor</button>
        <button class="btn ghost sm" type="button" data-kosong>Kosongkan</button>
      </div>
    </header>

    <div class="chat-quick" data-quick></div>
    <div class="chat-log" data-log role="log" aria-live="polite" aria-relevant="additions"></div>

    <form class="chat-composer" data-form>
      <label class="sr-only" for="chat-soalan">Soalan</label>
      <textarea id="chat-soalan" name="soalan" rows="1" maxlength="1000" placeholder="Tanya tentang data cerapan…" required></textarea>
      <button class="btn" type="submit" data-hantar>Hantar</button>
    </form>
    <p class="chat-nota">${esc(ganti(conf.nota))}</p>
  </div>`;

  const log = el.querySelector('[data-log]');
  const quick = el.querySelector('[data-quick]');
  const form = el.querySelector('[data-form]');
  const input = form.elements.soalan;
  const btn = el.querySelector('[data-hantar]');
  const badge = el.querySelector('[data-ai-badge]');
  const btnTutup = el.querySelector('[data-tutup]');

  const tutupChat = () => {
    const lalai = cfg.default;
    let prev = bacaLaluan(lalai);
    if (!cfg.pages.some(p => p.id === prev) || prev === ctx.page?.id) prev = lalai;
    location.hash = `#/${prev}`;
  };

  btnTutup.addEventListener('click', tutupChat);
  el.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    tutupChat();
  });

  const lukis = () => {
    log.innerHTML = sejarah.length
      ? sejarah.map(m => `<div class="chat-msg ${m.role === 'user' ? 'user' : 'bot'}">
          <div class="chat-bubble">${esc(m.text).replace(/\n/g, '<br>')}</div>
          <span class="chat-masa">${esc(m.masa)}</span>
          ${m.nota ? `<small class="chat-nota-msg">${esc(m.nota)}</small>` : ''}
        </div>`).join('')
      : `<div class="chat-welcome"><p>${esc(ganti(conf.welcome))}</p></div>`;
    log.scrollTop = log.scrollHeight;
  };

  const senaraiQuick = Array.isArray(conf.quick) ? conf.quick : [];
  quick.innerHTML = senaraiQuick.map(q => `<button class="chat-chip" type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('');
  quick.hidden = !senaraiQuick.length;

  const tanya = async teks => {
    const q = String(teks || '').trim();
    if (!q || sibuk) return;
    sibuk = true;
    btn.disabled = true;

    sejarah.push({ role: 'user', text: q, masa: masaSekarang() });
    simpanSejarah(sejarah);
    lukis();

    const taip = document.createElement('div');
    taip.className = 'chat-msg bot chat-typing';
    taip.innerHTML = '<div class="chat-bubble"><span></span><span></span><span></span></div>';
    log.append(taip);
    log.scrollTop = log.scrollHeight;

    let jawapan = '';
    let nota = '';

    try {
      if (sediaAI(ai)) {
        try {
          const konteks = await konteksData(ctx);
          jawapan = await tanyaAI({ soalan: q, konteks, sejarah: sejarah.slice(0, -1) });
        } catch (err) {
          nota = 'Mod AI gagal: ' + (err.message || 'ralat') + '. Jawapan tempatan digunakan.';
          jawapan = await jawabSoalan(q, ctx);
        }
      } else {
        jawapan = await jawabSoalan(q, ctx);
      }
    } catch (err) {
      jawapan = 'Maaf, saya tidak dapat membaca data: ' + (err.message || 'ralat') + '.';
    } finally {
      taip.remove();
      sejarah.push({ role: 'assistant', text: jawapan, masa: masaSekarang(), nota });
      sejarah = sejarah.slice(-MAKS);
      simpanSejarah(sejarah);
      sibuk = false;
      btn.disabled = false;
      lukis();
      input.focus();
    }
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    tanya(q);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  quick.addEventListener('click', e => {
    const b = e.target.closest('[data-q]');
    if (b) tanya(b.dataset.q);
  });

  el.querySelector('[data-kosong]').addEventListener('click', () => {
    if (!sejarah.length) return;
    if (!confirm('Kosongkan sejarah perbualan pada peranti ini?')) return;
    sejarah = [];
    simpanSejarah(sejarah);
    lukis();
  });

  el.querySelector('[data-lapor]').addEventListener('click', async () => {
    const soalan = [...sejarah].reverse().find(m => m.role === 'user');
    const jawapan = [...sejarah].reverse().find(m => m.role === 'assistant');
    const butiran = [
      soalan ? `Soalan: ${soalan.text}` : '',
      jawapan ? `Jawapan: ${jawapan.text}` : '',
      'Terangkan masalah atau cadangan anda di sini:'
    ].filter(Boolean).join('\n\n');

    try {
      const rec = await bukaAduanBaru(ctx, {
        tajuk: 'Aduan daripada chatbot',
        halaman: 'Chatbot',
        sumber: 'chat',
        butiran
      });
      if (rec) {
        await beritahu('<h2>Aduan direkodkan</h2><p>Aduan disimpan pada peranti ini bersama cap masa dan sejarah. Buka halaman Aduan untuk semak status.</p>');
      }
    } catch (err) {
      await beritahu(`<h2>Aduan gagal</h2><p class="err">${esc(err.message || 'Ralat tidak diketahui.')}</p>`);
    }
  });

  if (badge) badge.title = sediaAI(ai)
    ? 'Mod AI aktif melalui tetapan pada peranti ini.'
    : 'Jawapan dikira daripada data tempatan.';

  lukis();
}
