// Format mesej chat kepada HTML selamat (subset Markdown).
// Semua teks di-escape dahulu; hanya tag yang dijana di sini dibenarkan.
// Subset disokong: tajuk # dan baris ALL-CAPS, **tebal**, *condong*,
// ~~coret~~, `kod`, blok ```, senarai -/*• dan 1., petikan >, jadual paip,
// pautan [label](https://...) dan URL telanjang https://.

import { esc } from './util.js';

function emphasis(s) {
  return s
    .replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_\n]+?)__/g, '<strong>$1</strong>')
    .replace(/~~([^~\n]+?)~~/g, '<del>$1</del>')
    .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
    .replace(/(?<![\p{L}\p{N}_])_([^_\n]+?)_(?![\p{L}\p{N}_])/gu, '<em>$1</em>');
}

function inline(raw) {
  const re = /(`[^`\n]+`)|(\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|#\/[^\s)]*)\))|(https?:\/\/[^\s<]+)/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(raw))) {
    out += emphasis(esc(raw.slice(last, m.index)));
    if (m[1]) {
      out += `<code>${esc(m[1].slice(1, -1))}</code>`;
    } else if (m[2]) {
      const luar = !m[4].startsWith('#/');
      out += `<a href="${esc(m[4])}"${luar ? ' target="_blank" rel="noopener noreferrer"' : ''}>${emphasis(esc(m[3]))}</a>`;
    } else if (m[5]) {
      let url = m[5];
      let trail = '';
      const mm = /[.,;:!?]+$/.exec(url);
      if (mm) { trail = mm[0]; url = url.slice(0, -trail.length); }
      if (url.endsWith(')') && !url.includes('(')) { trail = `)${trail}`; url = url.slice(0, -1); }
      out += `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>${esc(trail)}`;
    }
    last = m.index + m[0].length;
  }
  out += emphasis(esc(raw.slice(last)));
  return out;
}

function pecahBaris(line) {
  let s = String(line).trim().replace(/\\\|/g, '\u0001');
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map(x => x.replace(/\u0001/g, '|').trim());
}

function barisPemisah(line) {
  if (!line.includes('-')) return false;
  const cells = pecahBaris(line);
  return cells.length > 0 && cells.every(c => /^:?-{3,}:?$/.test(c));
}

const capsHeading = t => t.length >= 3 && t.length <= 72
  && t === t.toUpperCase()
  && /[A-ZÀ-ÖØ-Þ]/.test(t)
  && !t.includes(':')
  && !/[.!?]$/.test(t);

export function formatChat(teks) {
  const baris = String(teks ?? '').replace(/\r\n?/g, '\n').split('\n');
  let html = '';
  let para = [];
  let senarai = null;
  let jenisSenarai = '';
  let kutip = [];

  const flushPara = () => {
    if (para.length) {
      html += `<p class="chat-md-p">${para.map(x => inline(x)).join('<br>')}</p>`;
      para = [];
    }
  };
  const flushSenarai = () => {
    if (senarai) {
      const tag = jenisSenarai === 'ol' ? 'ol' : 'ul';
      html += `<${tag} class="chat-md-list">${senarai.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`;
      senarai = null;
      jenisSenarai = '';
    }
  };
  const flushKutip = () => {
    if (kutip.length) {
      html += `<blockquote class="chat-md-quote">${kutip.map(x => inline(x)).join('<br>')}</blockquote>`;
      kutip = [];
    }
  };
  const flushSemua = () => { flushPara(); flushSenarai(); flushKutip(); };

  for (let i = 0; i < baris.length; i++) {
    const line = baris[i];

    if (/^\s*```/.test(line)) {
      flushSemua();
      const kod = [];
      i++;
      while (i < baris.length && !/^\s*```/.test(baris[i])) kod.push(baris[i++]);
      html += `<pre class="chat-code"><code>${esc(kod.join('\n'))}</code></pre>`;
      continue;
    }

    if (line.includes('|') && i + 1 < baris.length && barisPemisah(baris[i + 1])) {
      flushSemua();
      const kepala = pecahBaris(line);
      i += 2;
      const rows = [];
      while (i < baris.length && baris[i].includes('|') && baris[i].trim()) rows.push(pecahBaris(baris[i++]));
      i--;
      html += `<div class="chat-md-table-wrap"><table class="chat-md-table"><thead><tr>${kepala.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }

    if (!line.trim()) { flushSemua(); continue; }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushSemua();
      html += '<hr class="chat-md-hr">';
      continue;
    }

    const atx = /^\s*(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (atx) {
      flushSemua();
      const lvl = Math.min(atx[1].length, 3);
      html += `<div class="chat-md-h chat-md-h${lvl}">${inline(atx[2])}</div>`;
      continue;
    }

    const ul = /^\s*[-*•]\s+(.+)$/.exec(line);
    if (ul) {
      flushKutip();
      flushPara();
      if (senarai && jenisSenarai !== 'ul') flushSenarai();
      if (!senarai) { senarai = []; jenisSenarai = 'ul'; }
      senarai.push(ul[1]);
      continue;
    }

    const ol = /^\s*\d{1,3}[.)]\s+(.+)$/.exec(line);
    if (ol) {
      const rest = ol[1].trim();
      if (capsHeading(rest)) {
        flushSemua();
        html += `<div class="chat-md-h chat-md-h3">${inline(rest)}</div>`;
        continue;
      }
      flushKutip();
      flushPara();
      if (senarai && jenisSenarai !== 'ol') flushSenarai();
      if (!senarai) { senarai = []; jenisSenarai = 'ol'; }
      senarai.push(ol[1]);
      continue;
    }

    const qt = /^\s*>\s?(.*)$/.exec(line);
    if (qt) {
      flushPara();
      flushSenarai();
      kutip.push(qt[1]);
      continue;
    }

    const t = line.trim();
    if (capsHeading(t)) {
      flushSemua();
      html += `<div class="chat-md-h chat-md-h3">${inline(t)}</div>`;
      continue;
    }

    if (senarai && senarai.length && /^\s+\S/.test(line)) {
      senarai[senarai.length - 1] += ` ${t}`;
      continue;
    }

    flushSenarai();
    flushKutip();
    para.push(t);
  }
  flushSemua();
  return html || esc(String(teks ?? ''));
}
