// Tetapan Pembantu AI pilihan. Kunci disimpan pada peranti ini sahaja.
// Amaran: kunci dalam pelayar boleh dilihat oleh sesiapa yang menggunakan peranti ini.
// Untuk kegunaan produksi, gunakan Worker proksi (folder worker/) supaya kunci tidak masuk pelayar.

const KUNCI = 'tilik.ai';
const KUNCI_STATUS = 'tilik.ai.status';
const DEFAULT = { enabled: false, endpoint: '', model: '', key: '' };

const bersih = (value, max = 300) => String(value ?? '').trim().slice(0, max);

export function bacaAI() {
  try {
    const raw = JSON.parse(localStorage.getItem(KUNCI) || '{}');
    return {
      enabled: raw.enabled === true,
      endpoint: bersih(raw.endpoint, 300),
      model: bersih(raw.model, 120),
      key: bersih(raw.key, 300)
    };
  } catch {
    return { ...DEFAULT };
  }
}

export function simpanAI(patch = {}) {
  const lama = bacaAI();
  const next = {
    enabled: patch.enabled === true,
    endpoint: bersih(patch.endpoint, 300),
    model: bersih(patch.model, 120),
    key: bersih(patch.key, 300)
  };
  try {
    localStorage.setItem(KUNCI, JSON.stringify(next));
    if (lama.enabled !== next.enabled || lama.endpoint !== next.endpoint || lama.model !== next.model || lama.key !== next.key) {
      tandaStatusAI(false, 'Tetapan AI berubah. Uji sambungan semula.');
    }
    return next;
  } catch {
    return null;
  }
}

export function sediaAI(s = bacaAI()) {
  return Boolean(s.enabled && /^https?:\/\//i.test(s.endpoint) && s.model);
}

export function bacaStatusAI() {
  try {
    const raw = JSON.parse(localStorage.getItem(KUNCI_STATUS) || '{}');
    return {
      ok: raw.ok === true,
      masa: String(raw.masa || ''),
      mesej: String(raw.mesej || '')
    };
  } catch {
    return { ok: false, masa: '', mesej: '' };
  }
}

export function tandaStatusAI(ok, mesej = '') {
  const data = {
    ok: ok === true,
    masa: new Date().toISOString(),
    mesej: String(mesej || '').slice(0, 300)
  };
  try { localStorage.setItem(KUNCI_STATUS, JSON.stringify(data)); } catch { /* storan disekat */ }
  try { window.dispatchEvent(new CustomEvent('tilik:ai', { detail: data })); } catch { /* abaikan */ }
  return data;
}

export async function tanyaAI({ soalan, konteks, sejarah = [] }) {
  const s = bacaAI();
  if (!sediaAI(s)) throw new Error('Mod AI belum lengkap. Tetapkan URL, model dan kunci pada halaman Tetapan.');
  if (!/^https?:\/\//i.test(s.endpoint)) throw new Error('URL API mesti bermula dengan https:// atau http://.');

  const sistem = [
    'Anda ialah Pembantu TILIK, pembantu data cerapan PdP untuk sebuah sekolah di Malaysia.',
    'Jawab dalam Bahasa Melayu yang jelas, ringkas dan profesional.',
    'Gunakan hanya data yang diberikan di bawah. Jangan reka angka atau nama.',
    'Jika data tiada, nyatakan dengan jujur dan cadangkan langkah seterusnya.',
    'Format jawapan dalam perenggan pendek atau senarai ringkas. Elakkan jawapan terlalu panjang.',
    '',
    'DATA SEMASA:',
    konteks
  ].join('\n');

  const mesej = [
    { role: 'system', content: sistem },
    ...sejarah.slice(-8).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.text || m.content || '').slice(0, 4000) })),
    { role: 'user', content: String(soalan || '').slice(0, 4000) }
  ];

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (s.key) headers.Authorization = `Bearer ${s.key}`;
    const res = await fetch(s.endpoint, {
      method: 'POST',
      headers,
      signal: ctrl.signal,
      body: JSON.stringify({ model: s.model, messages: mesej, temperature: 0.2 })
    });
    const teks = await res.text();
    let data = null;
    try { data = teks ? JSON.parse(teks) : null; } catch { data = null; }
    if (!res.ok) {
      const mesejRalat = data?.error?.message || data?.message || `HTTP ${res.status}`;
      throw new Error('API AI: ' + mesejRalat);
    }
    let jawapan = data?.choices?.[0]?.message?.content;
    if (Array.isArray(jawapan)) jawapan = jawapan.map(x => x?.text || '').join('');
    if (!jawapan) throw new Error('API AI tidak memulangkan teks jawapan.');
    tandaStatusAI(true, 'Sambungan AI berjaya.');
    return String(jawapan).trim();
  } catch (e) {
    const mesej = e.name === 'AbortError' ? 'Tamat masa menunggu API AI.' : (e.message || 'Ralat API AI.');
    tandaStatusAI(false, mesej);
    if (e.name === 'AbortError') throw new Error('API AI mengambil masa terlalu lama. Cuba lagi.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Ujian ringkas untuk mengesahkan endpoint, model dan kunci.
// Ini menghantar satu permintaan kecil dan mungkin menggunakan token API.
export async function ujiAI() {
  const s = bacaAI();
  if (!sediaAI(s)) throw new Error('Mod AI belum lengkap. Isi URL endpoint dan model terlebih dahulu.');
  return tanyaAI({
    soalan: 'Balas dengan satu perkataan: OK',
    konteks: 'Ujian sambungan TILIK. Tiada data sekolah dihantar.',
    sejarah: []
  });
}
