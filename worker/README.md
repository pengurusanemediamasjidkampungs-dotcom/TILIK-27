# TILIK AI Worker

Proksi Cloudflare Worker untuk Pembantu AI TILIK 27.

Worker ini:

- menyimpan kunci API di pelayan, bukan dalam pelayar;
- menerima permintaan format OpenAI daripada aplikasi;
- menghantar permintaan ke penyedia AI melalui `UPSTREAM_URL`;
- tidak menyimpan data guru, cerapan, aduan atau logo;
- menyekat origin, model dan saiz permintaan;
- menyediakan had kadar pilihan melalui KV.

## Endpoint

| Laluan | Kaedah | Tujuan |
|---|---|---|
| `/health` | GET | Semak Worker hidup dan model yang dibenarkan |
| `/v1/chat/completions` | POST | Proksi permintaan chat |

## Deploy

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npx wrangler deploy
```

Selepas deploy, URL akan kelihatan seperti:

```text
https://tilik-ai.<subdomain>.workers.dev
```

Endpoint penuh untuk Tetapan:

```text
https://tilik-ai.<subdomain>.workers.dev/v1/chat/completions
```

## Tetapan dalam aplikasi

1. Buka **Tetapan → Pembantu AI**.
2. Aktifkan mod AI.
3. Tampal URL endpoint Worker.
4. Isi model, contoh `gpt-4o-mini`.
5. Kosongkan medan **Kunci API** kerana kunci sebenar berada dalam Worker.
6. Simpan, kemudian tekan **Uji sambungan**.
7. Titik hijau pada butang terapung akan menyala selepas ujian berjaya.

## Konfigurasi

Semua nilai berada dalam `wrangler.toml`:

- `UPSTREAM_URL` — endpoint penyedia AI.
- `DEFAULT_MODEL` — model lalai jika permintaan tidak menyatakan model.
- `ALLOWED_MODELS` — senarai model dibenarkan, dipisahkan koma.
- `ALLOWED_ORIGINS` — origin yang dibenarkan, dipisahkan koma. Tambah origin GitHub Pages sekolah.
- `MAX_TOKENS` — had token jawapan.
- `RATE_LIMIT` — permintaan seminit bagi setiap IP apabila KV diaktifkan.

Contoh untuk AMD Radeon Token Factory:

```toml
UPSTREAM_URL = "https://developer.amd.com.cn/radeon/api/v1/chat/completions"
DEFAULT_MODEL = "DeepSeek-V4.1-Flash"
ALLOWED_MODELS = "DeepSeek-V4.1-Flash,DeepSeek-V4-Flash"
```

Kunci API dimasukkan melalui `wrangler secret put OPENAI_API_KEY`, bukan dalam fail ini.

Contoh untuk OpenRouter:

```toml
UPSTREAM_URL = "https://openrouter.ai/api/v1/chat/completions"
DEFAULT_MODEL = "openai/gpt-4o-mini"
ALLOWED_MODELS = "openai/gpt-4o-mini"
```

## Had kadar pilihan

```bash
npx wrangler kv namespace create RATE_KV
```

Buka komen `[[kv_namespaces]]` dalam `wrangler.toml`, isi `id`, kemudian deploy semula.

Tanpa KV, Worker masih berjalan tetapi had kadar hanya bergantung pada tetapan Cloudflare.

## Ujian

```bash
curl https://tilik-ai.<subdomain>.workers.dev/health
```

```bash
curl -X POST https://tilik-ai.<subdomain>.workers.dev/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-4o-mini","messages":[{"role":"user","content":"Balas OK"}]}'
```

## Pembangunan tempatan

Cipta `worker/.dev.vars` (tidak dijejaki Git):

```text
OPENAI_API_KEY=sk-...
```

Kemudian:

```bash
npm run dev
```

## Keselamatan

- Jangan masukkan `OPENAI_API_KEY` ke `wrangler.toml` atau repo.
- Jangan tambah origin `*` pada `ALLOWED_ORIGINS` untuk produksi.
- Kunci API yang diletakkan terus dalam Tetapan pelayar boleh dilihat oleh pengguna peranti itu. Gunakan Worker untuk sekolah.
- Worker ini tidak menyimpan data pengguna. Semua data TILIK kekal dalam IndexedDB peranti.
