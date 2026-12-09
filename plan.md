# Pelan Induk TILIK 27

Dokumen ini ialah pelan hidup untuk kerja UI, tema, identiti sekolah, dashboard, Pembantu TILIK dan sistem aduan. Kemas kini status di sini setiap kali satu fasa selesai.

## 1. Matlamat

1. Paparan telefon 412px yang kemas, profesional dan mudah digunakan.
2. Dashboard yang lengkap dengan data sebenar, bukan angka contoh.
3. Tema boleh dipilih (10 preset + tema adat) tanpa menjejaskan cetakan.
4. Identiti sekolah boleh diubah: nama, nama pendek, kod, alamat, telefon, e-mel dan logo.
5. Foto guru boleh dimuat naik dan dipaparkan pada dashboard serta halaman berkaitan.
6. Pembantu TILIK boleh menjawab soalan data tanpa API, dengan pilihan mod AI.
7. Semua aduan, cadangan dan komentar direkodkan dengan cap masa, status dan sejarah perubahan.
8. Tiada data pengguna dipadam secara senyap. Import dan pemulihan menggabung, bukan menimpa seluruh pangkalan data.

## 2. Prinsip

- **Config-driven**: nama, menu, kitaran, medan data, instrumen, rubrik dan tema datang daripada `config/`.
- **Offline-first**: data utama dalam IndexedDB. Tiada muat naik automatik ke pelayan.
- **Tiada build step**: HTML, CSS dan JS tulen. Jalankan melalui `run.bat`.
- **Aksesibel**: sasaran sentuh 48px, fokus kelihatan, kontras WCAG AA, hormati `prefers-reduced-motion`.
- **Selamat secara lalai**: kunci API AI tidak disertakan dalam repo; jika diaktifkan, ia disimpan pada peranti dengan amaran.
- **Boleh diaudit**: setiap aduan mempunyai `dicipta`, `dikemasKini` dan `sejarah[]`.

## 3. Seni Bina Fail

```text
config/
  app.json            # aplikasi, halaman, nav.primary
  entities.json       # guru, pencerah, cerapan, aduan
  themes.json         # 10 tema preset + auto light/dark
  instruments/        # instrumen dan rubrik
core/
  app.js              # boot, nav, menu, identiti, butang terapung
  tema.js             # enjin tema + tema adat
  identiti.js         # nama sekolah + logo (localStorage)
  imej.js             # kecilkan logo/foto sebelum simpan
  analisis.js         # enjin statistik tunggal
  pembantu.js         # jawapan data tempatan
  chatbot.js          # halaman chatbot
  ai.js               # mod AI pilihan (OpenAI-compatible) + status ujian
  aduan.js            # CRUD aduan + sejarah + eksport/import
  aduan-ui.js         # dialog aduan dikongsi
  ui-aduan.js         # halaman aduan
  setting.js          # halaman tetapan
  pilihan.js          # keutamaan paparan (butang terapung)
  laluan.js           # laluan halaman sebelumnya dalam sesi
  components.js       # REG komponen
css/
  tokens.css          # token asas
  base.css            # susun atur, borang, nav, dialog, FAB
  tema.css            # pemilih tema
  dashboard.css       # dashboard
  setting.css         # identiti, logo, foto guru, sumber
  chatbot.css         # chat
  aduan.css           # aduan
worker/
  src/index.js        # proksi AI Cloudflare (kunci di pelayan)
  wrangler.toml
  README.md
pages/
  dashboard.html
  data.html
  jadual.html
  cerapan.html
  laporan.html
  chat-bot.html
  setting.html
  aduan.html
bugs.report           # templat/salinan JSON aduan
plan.md               # dokumen ini
```

## 4. Fasa Kerja

### Fasa 1 — Tema dan Identiti
- [x] `config/themes.json` dengan 10 preset.
- [x] `core/tema.js` menerbitkan token penuh daripada 3 warna.
- [x] Tema adat tanpa had, disimpan pada peranti.
- [x] Cache tema untuk elak kelipan semasa muat semula.
- [x] `css/tema.css` dan pemilih tema dalam halaman Tetapan.
- [x] `core/identiti.js` dan `core/imej.js`.
- [x] Halaman Tetapan untuk identiti dan logo.

### Fasa 2 — Navigasi dan Appbar
- [x] Logo sekolah dalam appbar (fallback monogram).
- [x] Menu boleh buka/tutup; butang kurang penting disorok pada telefon.
- [x] Nav bawah daripada `config/app.json` → `nav.primary`.
- [x] Menu penuh mengandungi semua halaman, tema, Tetapan dan Aduan.
- [x] Jam dipaparkan pada desktop dan dalam menu telefon.
- [x] Jam masa nyata 12 jam (AM/PM) dengan hari dan tarikh di tengah appbar, sentiasa kelihatan pada semua saiz skrin.
- [x] Butang terapung Pembantu dengan logo sekolah, penanda AI hijau, lapisan paling hadapan (`z-index: 60`) dan togol hidup/mati dalam Tetapan.
- [x] Butang terapung disembunyikan pada halaman chatbot melalui `"fab": false` dalam `config/app.json`.
- [x] Skrol halaman dikunci semasa menu dibuka; skrol dalam menu tidak menyeret halaman di belakang.

### Fasa 3 — Dashboard Ultra
- [ ] `core/analisis.js` sebagai sumber angka tunggal.
- [ ] Hero dengan cincin kemajuan dan tindakan seterusnya.
- [ ] 6 KPI: guru, pencerap, selesai, purata, tertunggak, tanpa tarikh.
- [ ] Kemajuan setiap kitaran.
- [ ] Taburan band daripada instrumen.
- [ ] Jadual terdekat dan tindakan segera.
- [ ] Aktiviti terkini.
- [ ] Liputan data dan kemajuan panitia.
- [ ] Animasi kiraan, bar dan cincin; hormati reduced-motion.
- [x] Memo peribadi dengan senarai semak bercap masa (`core/memo.js`).
- [x] Kad waktu solat daripada `config/waktu-solat.json` dengan sorotan waktu seterusnya, kira detik dan ulang ke Subuh esok (`core/waktu-solat.js`).
- [x] Bar navigasi bawah 5 item utama berikon dengan keadaan aktif jelas, sheet menu berikon untuk semua halaman, dan badge kiraan Cerapan/Aduan daripada `config/app.json` (`pages[].icon`, `pages[].badge`).
- [x] Jam randik dan kira detik dengan keadaan kekal merentas halaman (`core/alat-masa.js`).
- [x] Harness automatik dashboard untuk memo, alat masa dan susun atur (`tools/harness.mjs`).
- [x] Hero tindakan seterusnya dan papan analisis (kemajuan kitaran, panitia, taburan band, liputan data, cerapan terkini) daripada enjin analisis tunggal (`core/analisis.js`, komponen `tindakan` dan `papan-analisis`).

### Fasa 4 — Tetapan
- [x] Nama sekolah, nama pendek, kod, alamat, telefon, e-mel.
- [x] Muat naik, pratonton dan buang logo.
- [x] Senarai guru dengan foto, muat naik dan buang foto.
- [x] Carian guru.
- [x] Tetapan AI pilihan (URL, model, kunci) dengan amaran keselamatan.
- [x] Uji sambungan AI dan penanda status hijau pada butang terapung.
- [x] Worker Cloudflare `tilik-ai` di-deploy dan diuji hujung ke hujung (URL dan model diisi awal daripada `config/ai.json`).
- [x] Pemilih tema, butang terapung dan ringkasan sumber data dalam Tetapan.

### Fasa 5 — Pembantu TILIK
- [x] Halaman chat dengan logo sekolah.
- [x] Jawapan tempatan berdasarkan `core/analisis.js`.
- [x] Soalan pantas dan sejarah perbualan pada peranti.
- [x] Mod AI pilihan melalui endpoint OpenAI-compatible atau Worker.
- [x] Butang “Laporkan” untuk mencipta aduan daripada perbualan.
- [x] Jika AI gagal, jawapan tempatan digunakan sebagai sandaran.
- [x] Butang pangkah (X) dalam kepala chatbot untuk kembali ke halaman sebelumnya; kekunci Escape juga berfungsi.
- [x] Konteks penuh untuk mod AI: identiti sistem, semua entiti, analisis, masa Malaysia dan waktu solat (`core/konteks.js`); templat draf laporan dalam `config/chatbot.json`.
- [x] Carian data global merentas semua entiti dengan metadata dalam `config/carian.json` dan enjin `core/carian.js`; hasil dipaparkan dengan pautan halaman berkaitan, dan hasil relevan disisipkan ke dalam konteks AI.
- [x] Format mesej chat selamat (`core/chat-format.js`): subset Markdown (tajuk, tebal, condong, kod, senarai, jadual, pautan) dirender tanpa simbol tertinggal; HTML kekal teks; jawapan panjang tidak melimpah keluar skrin.

### Fasa 6 — Aduan
- [x] Entiti `aduan` dalam `config/entities.json`.
- [x] `core/aduan.js`: cipta, kemas kini, komen, sejarah, eksport, import.
- [x] `pages/aduan.html`: borang, penapis, senarai, butiran, tindak balas.
- [x] Setiap rekod mempunyai `dicipta`, `dikemasKini`, `status`, `keutamaan`, `sumber`, `sejarah[]`.
- [x] Eksport `bugs.report` (JSON) dan import semula dengan gabungan.
- [x] Integrasi chatbot: aduan daripada chat ditandakan `sumber: "chat"`.

### Fasa 7 — Pengujian
- [x] `node --check` untuk semua JS yang diubah.
- [x] JSON config sah.
- [x] Ujian 412px, 360px dan 320px.
- [x] Tiada ralat konsol (termasuk favicon 404).
- [x] Import CSV berfungsi (ujian harness); import XLSX menggunakan laluan kod sama.
- [x] Sandaran dan pemulihan masih menggabung (ujian harness).
- [ ] Tema kekal selepas muat semula (belum ujian automatik).
- [ ] Aduan kekal selepas muat semula dan boleh dieksport/import (belum ujian automatik).

### Fasa 8 — Deploy
- [ ] Commit dan push ke GitHub Pages hanya selepas pengesahan pengguna.
- [ ] Uji versi GitHub Pages pada telefon.
- [ ] Simpan salinan `bugs.report` dalam repo jika perlu.

### Fasa 9 — Manifes Sistem
- [x] `tools/manifest.js` mengimbas pokok projek.
- [x] `latest_system_file.json` merekod saiz fail, cap masa, pokok folder, ringkasan folder dan jenis fail.
- [x] `run.bat` menjana semula manifes sebelum pelayan dimulakan.
- [x] `tools/push.js` menjana semula manifes sebelum commit/push.
- [x] Semak manifes selepas setiap fasa pembangunan.

Manifes ini ialah rujukan pantas untuk:
- fail mana yang berubah dan bila;
- saiz fail yang semakin membesar;
- folder yang perlu dipecahkan atau dibersihkan;
- fail yang perlu ditambah ke `.gitignore` jika mengandungi data sensitif.

### Fasa 10 — Ketahanan, PWA dan pilihan masa depan
- [x] Ketahanan storan: kendali `onblocked` dan `navigator.storage.persist()` dalam `core/store.js`.
- [x] Peringatan sandaran (cap masa sandaran terakhir) dalam komponen sandaran.
- [x] Padam lembut dan tong kitar semula (`dipadamPada`, pulih/padam kekal dari halaman Data).
- [x] Log aktiviti peranti (entiti `audit`, dipapar dalam Tetapan; dikecualikan daripada konteks AI dan carian).
- [x] PWA: `manifest.webmanifest`, service worker (`sw.js`) dan ikon PNG (`icons/`).
- [ ] Peranan pengguna dan penyegerakan berbilang peranti — perlukan pelayan (Worker + storan pusat); reka bentuk semasa offline-first satu peranti.
- [ ] Korpus pendidikan luar (RAG) dalam Worker — perlukan dokumen rasmi dan keperluan sitasi yang jelas.
- [ ] Instrumen rasmi — item dan rubrik mesti disediakan sekolah bagi menggantikan `pdp-sample-v1`.
- [ ] Kunci `STITCH_API_KEY` — tetapkan pada persekitaran OpenCode untuk menggunakan MCP Stitch.

## 5. Model Data Aduan

```json
{
  "id": "uuid",
  "tajuk": "Butang simpan tidak berfungsi",
  "jenis": "Bug",
  "keutamaan": "Tinggi",
  "status": "Baru",
  "halaman": "Cerapan",
  "butiran": "Butang simpan tidak memberi respons.",
  "nama": "Nama pengguna",
  "hubungan": "e-mel atau telefon",
  "sumber": "halaman",
  "tindakBalas": "",
  "dicipta": "2026-12-09T08:00:00.000Z",
  "dikemasKini": "2026-12-09T08:00:00.000Z",
  "sejarah": [
    {
      "masa": "2026-12-09T08:00:00.000Z",
      "oleh": "Pengguna",
      "tindakan": "Aduan dicipta",
      "nota": "Butang simpan tidak berfungsi."
    }
  ]
}
```

Peraturan:
- `dicipta` tidak berubah selepas rekod dibuat.
- `dikemasKini` dikemas kini pada setiap perubahan.
- Setiap perubahan status, tindak balas atau komen menambah satu entri `sejarah`.
- Tiada padam. Aduan ditutup dengan status `Ditutup`.
- Import menggabung mengikut `id`; rekod tanpa `id` dianggap baharu.

## 6. Format `bugs.report`

```json
{
  "app": "TILIK 27",
  "versi": 1,
  "dieksport": "2026-12-09T08:00:00.000Z",
  "jumlah": 0,
  "aduan": []
}
```

Fail ini ialah **templat dan hasil eksport**. Pelayar tidak boleh menulis terus ke fail dalam repo; halaman Aduan menyimpan rekod dalam IndexedDB dan memuat turun `bugs.report` apabila diminta.

## 7. Keselamatan dan Had

- GitHub Pages ialah hosting statik. Tiada pelayan untuk menyimpan aduan secara pusat.
- Aduan, logo dan foto guru disimpan pada peranti pengguna.
- Kunci API AI dalam `localStorage` boleh dilihat oleh pengguna peranti itu. Untuk produksi, gunakan proksi pelayan; projek ini menyediakan Worker Cloudflare dalam `worker/` dan URL awamnya didaftarkan dalam `config/ai.json` supaya kunci tidak perlu disimpan di pelayar.
- Data sandaran dan aduan boleh dieksport sebagai JSON untuk disimpan dalam repo atau dihantar kepada penyelaras.
- Jangan masukkan data murid atau guru sebenar ke dalam repo awam.

## 8. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Storan pelayar penuh | Kecilkan gambar, had saiz, beri mesej jelas, benarkan buang logo/foto |
| Tema tidak konsisten | Semua warna melalui token; tema hanya menukar token |
| Nombor dashboard bercanggah | Satu enjin `core/analisis.js` untuk semua paparan |
| Aduan hilang | Eksport `bugs.report`; import menggabung |
| Kunci AI terdedah | Amaran jelas, mod AI lalai mati, cadangan proksi |
| Navigasi sesak pada 412px | Nav utama 5 item; halaman lain dalam menu boleh buka/tutup |
| Cetakan terjejas oleh tema gelap | Tema hanya `@media screen`; cetakan hitam atas putih |

## 9. Definisi Selesai

Satu fasa dianggap selesai apabila:
1. Tiada ralat konsol pada halaman yang diuji.
2. Paparan 412px kemas dan tiada teks terpotong.
3. Semua butang penting boleh dicapai dengan sentuhan 48px.
4. Data lama tidak berubah kecuali medan yang diedit.
5. `node --check` lulus dan JSON sah.
6. Perubahan dilaporkan dalam jawapan akhir.
