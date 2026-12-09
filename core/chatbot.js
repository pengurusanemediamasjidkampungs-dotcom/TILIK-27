// Chatbot TILIK: jawapan tempatan daripada data sebenar, dengan mod AI pilihan.
// Sejarah perbualan disimpan pada peranti. Tiada data sekolah dalam fail ini.

import { esc, inisial, beritahu } from './util.js';
import { baca } from './identiti.js';
import { bacaAI, sediaAI, tanyaAI } from './ai.js';
import { jawabSoalan } from './pembantu.js';
import { bukaAduanBaru } from './aduan-ui.js';
import { bacaLaluan } from './laluan.js';
import { konteksPenuh, petaKonteks, isiTemplate } from './konteks.js';
import { formatChat } from './chat-format.js';
import { simpanDraf } from './draf.js';

const KUNCI = 'tilik.chatbot';
const MAKS = 40;

function bacaSejarah() {
  try {
    const a = JSON.parse(localStorage.getItem(KUNCI) || '[]');
    if (!Array.isArray(a)) return [];
    return a
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
      .slice(-MAKS)
      .map(m => ({
        role: m.role,
        text: m.text.slice(0, 12000),
        masa: String(m.masa || ''),
        nota: String(m.nota || ''),
        jenis: m.jenis === 'draf' ? 'draf' : '',
        pautan: Array.isArray(m.pautan)
          ? m.pautan
            .filter(p => p && /^#\/[a-z0-9-]+$/i.test(String(p.hash || '')))
            .slice(0, 3)
            .map(p => ({ label: String(p.label || '').slice(0, 40), hash: String(p.hash) }))
          : []
      }));
  } catch {
    return [];
  }
}

function simpanSejarah(a) {
  try { localStorage.setItem(KUNCI, JSON.stringify(a.slice(-MAKS))); } catch { /* storan penuh */ }
}

const masaSekarang = () => new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });

// Menu shortcut: sokong format lama (teks) dan format baharu (objek).
// Setiap item boleh ada prompt, template (id config) atau teks templat terus.
function bacaMenu(conf) {
  const sumber = Array.isArray(conf.menu) ? conf.menu : (Array.isArray(conf.quick) ? conf.quick : []);
  return sumber
    .map(item => {
      if (typeof item === 'string') return { label: item, prompt: item };
      if (!item || typeof item !== 'object') return null;
      return {
        label: String(item.label || item.prompt || item.template || '').trim(),
        prompt: String(item.prompt || '').trim(),
        template: String(item.template || '').trim(),
        teks: String(item.teks || ''),
        ai: item.ai !== false
      };
    })
    .filter(x => x && x.label && (x.prompt || x.template || x.teks));
}

function cariTemplate(conf, id) {
  const senarai = Array.isArray(conf.templates) ? conf.templates : [];
  return senarai.find(t => t && t.id === id) || null;
}

export async function chatbot(el, ctx) {
  const { cfg } = ctx;
  const ident = baca(cfg);
  const ai = bacaAI();

  let conf = { welcome: '', nota: '', menu: [], templates: [], konteks: {} };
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
      ? sejarah.map((m, i) => `<div class="chat-msg ${m.role === 'user' ? 'user' : 'bot'}" data-i="${i}">
          <div class="chat-bubble">${formatChat(m.text)}</div>
          <span class="chat-masa">${esc(m.masa)}</span>
          ${m.jenis === 'draf' ? `<div class="chat-act">
            <button class="btn ghost sm" type="button" data-draf-simpan="${i}">Guna dalam laporan</button>
            <button class="btn ghost sm" type="button" data-draf-salin="${i}">Salin</button>
          </div>` : ''}
          ${Array.isArray(m.pautan) && m.pautan.length ? `<div class="chat-act">
            ${m.pautan.map(p => `<a class="btn ghost sm" href="${esc(p.hash)}">${esc(p.label)}</a>`).join('')}
          </div>` : ''}
          ${m.nota ? `<small class="chat-nota-msg">${esc(m.nota)}</small>` : ''}
        </div>`).join('')
      : `<div class="chat-welcome"><p>${esc(ganti(conf.welcome))}</p></div>`;
    log.scrollTop = log.scrollHeight;
  };

  const menu = bacaMenu(conf);
  quick.innerHTML = menu.map((m, i) => `<button class="chat-chip${m.template || m.teks ? ' draf' : ''}" type="button" data-menu="${i}">${esc(m.label)}</button>`).join('');
  quick.hidden = !menu.length;

  const janaDraf = async (m) => {
    const tpl = cariTemplate(conf, m.template);
    const teksTpl = m.teks || tpl?.teks || '';
    if (!teksTpl) throw new Error('Templat laporan tidak ditemui dalam config/chatbot.json.');
    const { peta } = await petaKonteks(ctx, conf.konteks || {});
    return {
      teks: isiTemplate(teksTpl, peta).trim(),
      tajuk: String(tpl?.tajuk || m.label || 'Draf laporan').trim(),
      jenis: String(tpl?.jenis || 'cadangan').trim()
    };
  };

  const tanya = async (teks, { draf = null } = {}) => {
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
    let jenis = '';
    let pautan = [];
    const meta = {};

    try {
      if (draf) {
        let drafTeks = '';
        try {
          const d = await janaDraf(draf);
          drafTeks = d.teks;
          jenis = 'draf';
        } catch (err) {
          nota = 'Templat gagal: ' + (err.message || 'ralat') + '.';
        }
        if (drafTeks && sediaAI(ai) && draf.ai !== false) {
          try {
            const konteks = await konteksPenuh(ctx, conf.konteks || {});
            const soalanAI = [
              draf.prompt || `Sediakan ${draf.label} berdasarkan data semasa.`,
              '',
              drafTeks ? 'DRAF ASAS (kekalkan fakta, perbaiki bahasa dan susunan):' : '',
              drafTeks
            ].filter(Boolean).join('\n');
            jawapan = await tanyaAI({ soalan: soalanAI, konteks, sejarah: sejarah.slice(0, -1) });
          } catch (err) {
            nota = 'Mod AI gagal: ' + (err.message || 'ralat') + '. Draf tempatan digunakan.';
            jawapan = drafTeks;
          }
        } else {
          jawapan = drafTeks;
        }
      } else if (sediaAI(ai)) {
        try {
          const konteks = await konteksPenuh(ctx, { ...(conf.konteks || {}), soalan: q });
          jawapan = await tanyaAI({ soalan: q, konteks, sejarah: sejarah.slice(0, -1) });
        } catch (err) {
          nota = 'Mod AI gagal: ' + (err.message || 'ralat') + '. Jawapan tempatan digunakan.';
          jawapan = await jawabSoalan(q, ctx, meta);
          pautan = meta.pautan || [];
        }
      } else {
        jawapan = await jawabSoalan(q, ctx, meta);
        pautan = meta.pautan || [];
      }
    } catch (err) {
      jawapan = 'Maaf, saya tidak dapat membaca data: ' + (err.message || 'ralat') + '.';
    } finally {
      taip.remove();
      sejarah.push({ role: 'assistant', text: jawapan, masa: masaSekarang(), nota, jenis, pautan });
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
    const b = e.target.closest('[data-menu]');
    if (!b) return;
    const m = menu[Number(b.dataset.menu)];
    if (!m) return;
    if (m.template || m.teks) tanya(m.label, { draf: m });
    else tanya(m.prompt || m.label);
  });

  log.addEventListener('click', async e => {
    const simpan = e.target.closest('[data-draf-simpan]');
    const salin = e.target.closest('[data-draf-salin]');
    if (!simpan && !salin) return;
    const i = Number((simpan || salin).dataset.drafSimpan ?? (salin || simpan).dataset.drafSalin);
    const m = sejarah[i];
    if (!m?.text) return;

    const simpanBtn = simpan ? e.target.closest('[data-draf-simpan]') : null;
    if (simpanBtn) {
      const d = simpanDraf(m.text, { tajuk: 'Draf chatbot', jenis: m.jenis || 'cadangan' });
      if (!d) {
        await beritahu('<h2>Draf gagal disimpan</h2><p>Storan peranti penuh atau disekat.</p>');
        return;
      }
      await beritahu('<h2>Draf disimpan</h2><p>Buka halaman <b>Cerapan</b>, pilih rekod, kemudian tekan <b>Guna draf chatbot</b> pada medan Catatan dan cadangan.</p>');
      return;
    }

    try {
      await navigator.clipboard.writeText(m.text);
      await beritahu('<h2>Draf disalin</h2><p>Teks draf telah disalin ke papan klip. Tampal pada medan Catatan dan cadangan atau dokumen lain.</p>');
    } catch {
      await beritahu('<h2>Salin gagal</h2><p>Pelayar tidak membenarkan akses papan klip. Pilih teks pada jawapan dan salin secara manual.</p>');
    }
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
