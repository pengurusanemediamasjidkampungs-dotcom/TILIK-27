// Cloudflare Worker: proksi AI untuk TILIK 27.
// Tujuan: simpan kunci API di pelayan, bukan dalam pelayar.
// Worker ini tidak menyimpan data guru, cerapan atau aduan.
// Semua nilai deployment datang daripada wrangler.toml dan secret.

const JSON_TYPE = 'application/json; charset=utf-8';

function senarai(nilai) {
  return String(nilai || '').split(',').map(x => x.trim()).filter(Boolean);
}

function cors(origin, env) {
  const dibenar = senarai(env.ALLOWED_ORIGINS);
  const ok = origin && dibenar.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : (dibenar[0] || 'null'),
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store'
  };
}

function asalDibenarkan(origin, env) {
  if (!origin) return true;
  return senarai(env.ALLOWED_ORIGINS).includes(origin);
}

function jawab(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': JSON_TYPE }
  });
}

async function hadKadar(env, ip) {
  if (!env.RATE_KV) return true;
  const had = Math.max(1, Number(env.RATE_LIMIT) || 30);
  const menit = Math.floor(Date.now() / 60000);
  const kunci = `rl:${ip}:${menit}`;
  const n = Number(await env.RATE_KV.get(kunci) || 0);
  if (n >= had) return false;
  await env.RATE_KV.put(kunci, String(n + 1), { expirationTtl: 120 });
  return true;
}

function sahkanMesej(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > 24) {
    return 'Senarai mesej tidak sah.';
  }
  let jumlah = 0;
  for (const m of messages) {
    if (!m || !['system', 'user', 'assistant'].includes(m.role)) return 'Peranan mesej tidak sah.';
    if (typeof m.content !== 'string' || !m.content.trim()) return 'Kandungan mesej kosong.';
    if (m.content.length > 8000) return 'Mesej terlalu panjang.';
    jumlah += m.content.length;
  }
  if (jumlah > 32000) return 'Jumlah kandungan mesej terlalu besar.';
  return '';
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const headers = cors(origin, env);
    const url = new URL(req.url);

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === '/health') {
      if (!asalDibenarkan(origin, env)) {
        return jawab({ ok: false, error: { message: 'Origin tidak dibenarkan.' } }, 403, headers);
      }
      return jawab({
        ok: true,
        service: 'tilik-ai',
        upstream: Boolean(env.UPSTREAM_URL),
        models: senarai(env.ALLOWED_MODELS),
        defaultModel: env.DEFAULT_MODEL || '',
        rateLimit: Number(env.RATE_LIMIT) || 30
      }, 200, headers);
    }

    if (req.method !== 'POST') {
      return jawab({ ok: false, error: { message: 'Kaedah tidak dibenarkan.' } }, 405, headers);
    }
    if (url.pathname !== '/v1/chat/completions') {
      return jawab({ ok: false, error: { message: 'Laluan tidak dijumpai.' } }, 404, headers);
    }
    if (!asalDibenarkan(origin, env)) {
      return jawab({ ok: false, error: { message: 'Origin tidak dibenarkan.' } }, 403, headers);
    }

    const panjang = Number(req.headers.get('Content-Length') || 0);
    if (panjang > 96 * 1024) {
      return jawab({ ok: false, error: { message: 'Permintaan terlalu besar.' } }, 413, headers);
    }

    const ip = req.headers.get('CF-Connecting-IP') || 'tanpa-ip';
    if (!(await hadKadar(env, ip))) {
      return jawab({ ok: false, error: { message: 'Terlalu banyak permintaan. Cuba sebentar lagi.' } }, 429, headers);
    }

    let badan;
    try {
      badan = await req.json();
    } catch {
      return jawab({ ok: false, error: { message: 'JSON tidak sah.' } }, 400, headers);
    }

    const ralat = sahkanMesej(badan?.messages);
    if (ralat) {
      return jawab({ ok: false, error: { message: ralat } }, 400, headers);
    }

    const dibenar = senarai(env.ALLOWED_MODELS);
    const model = String(badan.model || env.DEFAULT_MODEL || '').trim();
    if (!model) {
      return jawab({ ok: false, error: { message: 'Model tidak ditetapkan.' } }, 400, headers);
    }
    if (dibenar.length && !dibenar.includes(model)) {
      return jawab({ ok: false, error: { message: 'Model tidak dibenarkan.' } }, 400, headers);
    }

    const suhu = Number.isFinite(Number(badan.temperature))
      ? Math.min(1, Math.max(0, Number(badan.temperature)))
      : 0.2;
    const maxTokens = Math.min(2000, Math.max(64, Number(env.MAX_TOKENS) || 700));

    if (!env.OPENAI_API_KEY) {
      return jawab({ ok: false, error: { message: 'Kunci upstream belum ditetapkan pada Worker.' } }, 500, headers);
    }

    let upstreamUrl;
    try {
      upstreamUrl = new URL(String(env.UPSTREAM_URL || 'https://api.openai.com/v1/chat/completions'));
    } catch {
      return jawab({ ok: false, error: { message: 'UPSTREAM_URL tidak sah.' } }, 500, headers);
    }
    if (!/^https?:$/.test(upstreamUrl.protocol)) {
      return jawab({ ok: false, error: { message: 'UPSTREAM_URL mesti http atau https.' } }, 500, headers);
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 45000);

    try {
      const res = await fetch(upstreamUrl.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model,
          messages: badan.messages.map(m => ({ role: m.role, content: m.content })),
          temperature: suhu,
          max_tokens: maxTokens
        }),
        signal: ctrl.signal
      });

      const teks = await res.text();
      return new Response(teks, {
        status: res.status,
        headers: {
          ...headers,
          'Content-Type': res.headers.get('Content-Type') || JSON_TYPE
        }
      });
    } catch (e) {
      const mesej = e.name === 'AbortError'
        ? 'Pelayan AI tamat masa.'
        : 'Sambungan ke pelayan AI gagal.';
      return jawab({ ok: false, error: { message: mesej } }, 502, headers);
    } finally {
      clearTimeout(timer);
    }
  }
};
