# 01 — Struktur Sistem Semasa

**TILIK 27 · SMK Jugra**

Dokumen ini menerangkan sistem **sebagaimana adanya** pada 9 Disember 2026. Ia menjadi titik rujukan sebelum sebarang perubahan.

---

## 1. Gambaran ringkas

| Aspek | Keadaan semasa |
|---|---|
| Jenis | Laman statik HTML/CSS/JS tulen |
| Build step | Tiada |
| Framework | Tiada |
| Pangkalan data | IndexedDB dalam pelayar (`tilik`) |
| Pelayan | `python -m http.server` melalui `run.bat` |
| Port | `8080`, bind `127.0.0.1` sahaja (dibetulkan dalam F1-2) |
| Halaman | 5 (dashboard, data, jadual, cerapan, laporan) |
| Entiti | 3 (guru, pencerap, cerapan) |
| Instrumen | 1 contoh placeholder |
| Ujian | Tiada |
| Git | Repositori setempat, tiada remote (F1-1) |
| Log masuk | Tiada |
| Audit | Tiada |
| Sandaran | Muat turun JSON; pulih secara gabung |
| Cetakan | Template HTML → `window.print()` |

---

## 2. Peta fail

```text
tilik27/
├── index.html                     Cangkerang aplikasi
├── run.bat                        Mulakan pelayan + buka pelayar
├── stop.bat                       Hentikan pelayan TILIK 27 sahaja
├── tools/
│   └── server.ps1                 Pengurus pelayan (start/stop/status)
├── .gitignore                     Pengecualian Git setempat
├── AGENTS.md                      Peraturan projek
├── PELAN.txt                      Ringkasan pelan (baharu)
├── config/
│   ├── app.json                   Nama, sekolah, tahun, menu, kitaran
│   ├── entities.json              Definisi guru, pencerap, cerapan
│   └── instruments/
│       ├── index.json             Daftar instrumen
│       └── pdp-sample-v1.json     Instrumen contoh (placeholder)
├── core/
│   ├── app.js                     Bootstrap, router hash, nav
│   ├── components.js              REG: metric, upcoming, crud,
│   │                              scheduler, scorer, report, backup
│   └── store.js                   Pembalut IndexedDB generik
├── css/
│   ├── tokens.css                 Warna, saiz, jarak, bayang
│   └── base.css                   Gaya asas, cetakan, responsif
├── pages/
│   ├── dashboard.html             KPI + jadual terdekat
│   ├── data.html                  CRUD guru + pencerap + sandaran
│   ├── jadual.html                Penjana jadual + CRUD cerapan
│   ├── cerapan.html               Skor instrumen
│   └── laporan.html               Senarai selesai + templat cetak
└── docs/
    ├── README.md                  Cara mula (asal)
    └── 00–13, *.txt               Pelan ini (baharu)
```

---

## 3. Seni bina semasa

```text
+------------------------------- PELAYAR --------------------------------+
|  index.html                                                            |
|    |                                                                   |
|    +--> core/app.js                                                    |
|    |      |                                                            |
|    |      +-- fetch --> config/app.json          (nama, menu, kitaran) |
|    |      +-- fetch --> config/entities.json     (medan, label)        |
|    |      +-- fetch --> config/instruments/*.json (item, rubrik, band) |
|    |      +-- openStore('tilik', ['guru','pencerap','cerapan'])         |
|    |      |                                                            |
|    |      +--> core/store.js ---------> IndexedDB                      |
|    |      +--> core/components.js ----> pages/*.html (fetch + mount)   |
|    |      +--> #nav, #main                                             |
|    |                                                                   |
|    +--> css/tokens.css + css/base.css                                  |
+------------------------------------------------------------------------+
```

### Aliran permulaan

```text
run.bat
  -> tools/server.ps1 start
  -> py -3 -m http.server 8080 --bind 127.0.0.1
  -> tunggu port sedia, sahkan proses milik folder ini
  -> buka http://127.0.0.1:8080
  -> index.html
  -> app.js:
       1. fetch config/app.json + config/entities.json
       2. document.title = cfg.app.name
       3. openStore('tilik', ['guru','pencerap','cerapan'])
       4. bina nav daripada cfg.pages
       5. isi [data-text] daripada cfg
       6. go(): baca location.hash -> fetch pages/x.html
       7. mount(): jalankan komponen [data-c]
```

### Router

- Hash routing: `#/dashboard`, `#/data`, `#/jadual`, `#/cerapan`, `#/laporan`.
- Halaman tidak ditemui → halaman pertama (`cfg.pages[0]`).
- `window.tilikReload = go` membolehkan komponen memuat semula halaman selepas simpan.
- `main.focus()` selepas render — baik untuk pembaca skrin.

---

## 4. Halaman dan komponen

### 4.1 Halaman

| Halaman | Kandungan | Komponen |
|---|---|---|
| `dashboard` | 4 KPI + jadual terdekat | `metric`, `upcoming` |
| `data` | Guru, pencerap, sandaran | `crud`, `backup` |
| `jadual` | Jana jadual + senarai cerapan | `scheduler`, `crud` |
| `cerapan` | Pilih rekod, skor item | `scorer` |
| `laporan` | Senarai selesai + cetak | `report` + `<template>` |

### 4.2 Komponen (`REG`)

| Komponen | Tugas | Entiti/medan yang ditanam |
|---|---|---|
| `metric` | Kira count/avg daripada `data-expr` | Generik, ikut atribut |
| `upcoming` | 5 cerapan belum selesai | `cerapan`, `status`, `tarikh`, `guru`, `kitaran` |
| `crud` | Jadual + borang + padam + tampal | Generik ikut `entities.json` |
| `scheduler` | Jana guru × kitaran | `guru`, `pencerap`, `cerapan`, `dirancang` |
| `scorer` | Skor item, kira peratus/band | `cerapan`, `selesai`, `skor`, `peratus`, `band` |
| `report` | Cetak satu rekod | `cerapan`, `selesai`, `guru`, `kitaran` |
| `backup` | Muat turun/pulih JSON | Semua store |

**Kesimpulan:** `crud` benar-benar generik; komponen lain terikat pada nama entiti dan medan tertentu.

---

## 5. Konfigurasi

### 5.1 `config/app.json`

```json
{
  "app": { "name": "TILIK 27", "school": "SMK Jugra", "year": 2027,
           "tagline": "Cerap dengan teliti. Pimpin dengan jelas." },
  "default": "dashboard",
  "cycles": ["Cerapan 1", "Cerapan 2"],
  "defaultInstrument": "pdp-sample-v1",
  "pages": [
    { "id": "dashboard", "file": "pages/dashboard.html", "label": "Dashboard" },
    { "id": "data",      "file": "pages/data.html",      "label": "Data" },
    { "id": "jadual",    "file": "pages/jadual.html",    "label": "Jadual" },
    { "id": "cerapan",   "file": "pages/cerapan.html",   "label": "Cerapan" },
    { "id": "laporan",   "file": "pages/laporan.html",   "label": "Laporan" }
  ]
}
```

### 5.2 `config/entities.json`

- `guru`: `nama` (wajib), `panitia`, `jawatan`; `import: true`.
- `pencerap`: `nama` (wajib), `jawatan`; `import: true`.
- `cerapan`: `guru` (ref), `pencerap` (ref), `kitaran` (cfg), `tarikh` (date), `status` (`dirancang`/`selesai`).

### 5.3 Instrumen

- `index.json`: satu instrumen contoh.
- `pdp-sample-v1.json`: `maxScore: 4`, 2 domain, 3 item, 4 band.
- Rubrik wujud dalam JSON tetapi **tidak dipaparkan** dalam UI.
- Instrumen dilabel “Contoh instrumen (ganti dengan rasmi)”.

---

## 6. Model data semasa

```text
+-------------+        +------------------+        +-------------+
| guru        |        | cerapan          |        | pencerap    |
| id          |<-------| guru  (nama)     |------->| id          |
| nama        |        | pencerap (nama)  |        | nama        |
| panitia     |        | kitaran          |        | jawatan     |
| jawatan     |        | tarikh           |        +-------------+
+-------------+        | status           |
                       | skor{}           |
                       | peratus          |
                       | band             |
                       | instrumen        |
                       | catatan          |
                       +------------------+
```

**Nota penting:** `cerapan.guru` dan `cerapan.pencerap` menyimpan **nama**, bukan ID. Jika nama guru ditukar, rekod sejarah tidak lagi sepadan.

---

## 7. Kekuatan sistem semasa

1. **Ringan** — tiada npm, tiada build, tiada pangkalan data luaran.
2. **Config-driven** — `crud` membina jadual dan borang daripada `entities.json`.
3. **Instrumen-driven** — `scorer` membina UI daripada fail instrumen.
4. **Selamat secara asas** — `esc()` digunakan pada hampir semua output.
5. **Cetakan bersih** — `@media print` menyembunyikan UI dan hanya memaparkan `#print`.
6. **Sasaran mudah alih** — 412px, 48px, fokus kelihatan.
7. **Mudah dipasang** — salin folder, jalankan `run.bat`.

---

## 8. Kecacatan dan risiko teknikal

| # | Isu | Bukti | Kesan | Tahap |
|---|---|---|---|---|
| 1 | Penjana jadual tidak menunggu tulisan | `core/components.js:59` (`forEach(async)`, `setTimeout(400)`) | Jadual tidak lengkap; klik berulang menduplikasi | P0 |
| 2 | Pemulihan menggabung, bukan mengganti; tiada validasi | `core/store.js:20` | Data bercampur; backup rosak diterima | P0 |
| 3 | `data-id` tidak di-escape | `core/components.js:46` | XSS jika backup mengandungi ID berniat jahat | P0 |
| 4 | Padam rekod keras | `core/components.js:50`, `store.js:19` | Bercanggah dengan peraturan “jangan padam data” | P0 |
| 5 | Skor separa dibenarkan | `core/components.js:78` | Laporan tidak lengkap tetapi berstatus selesai | P0 |
| 6 | Entiti/medan ditanam dalam komponen | `components.js:39,57,64,84` | Tukar config → komponen rosak | P1 |
| 7 | Teks UI ditanam | `components.js`, `pages/*.html` | Tidak boleh tukar tanpa kod | P1 |
| 8 | Laporan tiada kepala surat/tandatangan | `pages/laporan.html` | Tidak layak sebagai dokumen rasmi | P0 |
| 9 | Port bercanggah; mungkin terbuka ke LAN | `run.bat:3-5` vs `README`/`AGENTS` | Sukar dipasang; risiko privasi | P0 |
| 10 | Tiada versi skema/migrasi | `core/store.js` | Naik taraf boleh rosakkan data | P1 |
| 11 | Tiada `onblocked`/`onversionchange` | `core/store.js` | Dua tab boleh menggantung | P1 |
| 12 | Tiada permintaan storan berterusan | `core/store.js` | Pelayar boleh buang data | P1 |
| 13 | `print()` serta-merta | `components.js:89` | Logo/fon belum dimuat semasa cetak | P2 |
| 14 | Tiada carian/tapis/eksport CSV | `crud` | Sukar urus 60+ guru | P1 |
| 15 | Tiada audit/pengesahan | Seluruh sistem | Tidak boleh dibuktikan kepada KPM | P0 |
| 16 | Tiada ujian/git | Root folder | Perubahan berisiko, tiada rollback | P0 |
| 17 | Nilai mentah CSS | `css/base.css` (`2px`, `960px`, `#17140d99`) | Tidak ikut token | P2 |
| 18 | Instrumen placeholder | `pdp-sample-v1.json` | Tidak boleh guna untuk cerapan rasmi | P0 |

---

## 9. Apa maksudnya kepada Pengetua

- Sistem ini **boleh** menyimpan dan mencetak cerapan asas.
- Sistem ini **belum** boleh dianggap rasmi kerana tiada instrumen rasmi, tiada pengesahan, tiada audit dan tiada laporan eksekutif.
- Risiko terbesar bukan kod, tetapi **data hilang** dan **laporan tidak diterima**.
- Sebelum digunakan untuk cerapan sebenar, P0 mesti ditutup dan UAT dijalankan.

---

## 10. Andaian dokumen

- Kod yang dibaca ialah versi terkini dalam folder ini.
- Tiada perubahan luar yang tidak dilihat.
- Data sebenar tidak dibaca atau diubah semasa semakan.
- Angka baris merujuk kepada fail pada 9 Disember 2026.
