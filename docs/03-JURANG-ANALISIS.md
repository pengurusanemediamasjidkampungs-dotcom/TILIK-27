# 03 — Analisis Jurang

**Sistem Semasa → Keperluan Pengetua KPM**

Analisis ini membandingkan kod semasa (lihat [01-STRUKTUR-SEMASA.md](01-STRUKTUR-SEMASA.md)) dengan keperluan (lihat [02-KEPERLUAN-PENGETUA.md](02-KEPERLUAN-PENGETUA.md)).

Keutamaan:

- **P0** — penghalang go-live; mesti selesai sebelum cerapan sebenar.
- **P1** — penting untuk penggunaan profesional; selesai sebelum v1.0.
- **P2** — penambahbaikan; boleh selepas go-live.

---

## 1. Ringkasan

| Keutamaan | Bilangan | Maksud |
|---|---:|---|
| P0 | 12 | Tidak boleh guna untuk data sebenar |
| P1 | 10 | Boleh guna, tetapi tidak profesional |
| P2 | 7 | Kemudahan dan kemasan |

**Kesimpulan:** sistem boleh menyimpan dan mencetak asas, tetapi **belum selamat, belum rasmi dan belum lengkap** untuk Pengetua.

---

## 2. Jurang P0 — penghalang go-live

| ID | Jurang | Bukti | Kesan kepada Pengetua | Tindakan | Fasa |
|---|---|---|---|---|---|
| G-01 | Penjana jadual tidak menunggu tulisan | `components.js:59` | Jadual tidak lengkap; rekod berganda | `await Promise.all`, kiraan selepas selesai, pratonton + sahkan | F4 |
| G-02 | Pemulihan menggabung tanpa validasi | `store.js:20` | Data bercampur; backup rosak diterima | Envelope + schema + pratonton + ganti/gabung | F1 |
| G-03 | ID tidak di-escape dalam jadual | `components.js:46` | XSS melalui backup berniat jahat | Escape atribut; sanitasi ID; CSP | F1 |
| G-04 | Padam rekod keras | `components.js:50` | Data hilang; bercanggah dengan dasar | Arkib `active:false`; padam hanya dengan kelulusan + audit | F1 |
| G-05 | Skor separa boleh dihantar | `components.js:78` | Laporan tidak lengkap dianggap selesai | Wajib semua item; pengesahan; status `draf` | F2 |
| G-06 | Tiada pengesahan Pengetua | Seluruh sistem | Laporan tidak boleh dipercayai | Status `disahkan`, `verifiedBy/At`, kunci | F3 |
| G-07 | Tiada audit | Seluruh sistem | Tiada akauntabiliti | Store audit tambah-sahaja | F1 |
| G-08 | Laporan tidak rasmi | `pages/laporan.html` | Tiada kepala surat/logo/tandatangan | Templat rasmi + print CSS | F3 |
| G-09 | Instrumen placeholder | `pdp-sample-v1.json` | Tidak sah untuk cerapan rasmi | Import instrumen rasmi + versi | F2 |
| G-10 | Tiada sandaran automatik/peringatan | `components.js:94` | Data hilang tanpa backup terkini | Peringatan + rekod tarikh + auto sebelum pulih | F1 |
| G-11 | Port bercanggah; mungkin terbuka LAN | `run.bat:3-5` | Sukar dipasang; risiko akses | Satu port (8080), bind `127.0.0.1`, `stop.bat` | F1 |
| G-12 | Tiada ujian/git | Root folder | Tiada rollback; regresi tidak dikesan | `git init`, ujian `node --test`, checklist | F1 |

---

## 3. Jurang P1 — profesional

| ID | Jurang | Bukti | Kesan | Tindakan | Fasa |
|---|---|---|---|---|---|
| G-13 | Entiti/medan ditanam | `components.js:39,57,64,84` | Tukar config merosakkan komponen | Baca entiti/medan daripada config | F1 |
| G-14 | Teks UI ditanam | `components.js`, `pages/*.html` | Sukar selaraskan istilah KPM | `app.ui` dictionary | F1 |
| G-15 | Tiada carian/tapis | `crud` | 60+ guru sukar diurus | Cari, tapis, susun, halaman | F1 |
| G-16 | Tiada import CSV berstruktur | `components.js:51` | Hanya nama; panitia/jawatan kosong | Import CSV/TSV dengan pemetaan | F1 |
| G-17 | Tiada ringkasan panitia/guru | `report` | Pengetua tidak nampak trend | Laporan agregat | F3 |
| G-18 | Tiada papan pemuka tindakan | `dashboard.html` | Tidak tahu apa perlu dibuat | KPI + amaran lewat/belum sah | F3 |
| G-19 | Tiada versi skema/migrasi | `store.js` | Naik taraf berisiko | `meta` + migrasi | F1 |
| G-20 | Tiada `onblocked`/storages | `store.js` | Dua tab menggantung; data boleh dibuang | Kendali versi + `storage.persist()` | F1 |
| G-21 | Tiada PWA/offline | Tiada manifest/SW | Gagal tanpa internet | Manifest + service worker | F5 |
| G-22 | Tiada CSV/PDF eksport pukal | `report` | Analisis luar sukar | CSV + cetak pukal | F3 |

---

## 4. Jurang P2 — kemasan

| ID | Jurang | Bukti | Kesan | Tindakan | Fasa |
|---|---|---|---|---|---|
| G-23 | `print()` serta-merta | `components.js:89` | Logo/fon belum dimuat | Tunggu `document.fonts.ready` + imej | F3 |
| G-24 | Nilai CSS mentah | `css/base.css` | Sukar ubah tema | Tokenkan `2px`, `960px`, `#17140d99` | F5 |
| G-25 | Tiada peta kekunci | Tiada | Pengguna papan kekunci lambat | `Ctrl+S`, `Esc`, arrow skor | F5 |
| G-26 | Tiada mod paparan | Tiada | Risiko edit semasa mesyuarat | `?mod=lihat` + sembunyikan butang | F5 |
| G-27 | Tiada graf | Tiada | Trend kurang jelas | Bar CSS/SVG tanpa pustaka | F3 |
| G-28 | Tiada eksport Word | Tiada | Ada pihak mahu `.doc` | HTML → `.doc` (terhad) | F3 |
| G-29 | Chatbot tiada | AGENTS backlog | Tidak kritikal | **Keluarkan dari skop** | — |

---

## 5. Yang sudah baik (kekalkan)

| Aspek | Sebab |
|---|---|
| Config-driven `crud` | Tambah entiti/medan tanpa kod |
| Instrumen JSON | Tukar rubrik tanpa kod |
| `esc()` | Asas keselamatan XSS |
| `@media print` | Cetakan bersih |
| 412px/48px | Sasaran mudah alih |
| `store.js` kecil | Mudah difahami |
| Tiada dependency | Mudah alih, tiada supply-chain |
| Bahasa Melayu | Sesuai pengguna |

---

## 6. Pemetaan jurang → fasa

```text
F1  G-02 G-03 G-04 G-07 G-10 G-11 G-12 G-13 G-14 G-15 G-16 G-19 G-20
F2  G-05 G-09
F3  G-06 G-08 G-17 G-18 G-22 G-23 G-27 G-28
F4  G-01
F5  G-21 G-24 G-25 G-26
```

---

## 7. Kriteria keluar

### F1
- [ ] Backup/restore drill lulus.
- [ ] Audit merekod semua mutasi.
- [ ] Tiada `data-id` tidak di-escape.
- [ ] `run.bat` berjalan pada 8080, hanya `127.0.0.1`.
- [ ] `node --test` lulus.
- [ ] Git awal + tag baseline.

### F2
- [ ] Instrumen rasmi dimuatkan dan disahkan PK.
- [ ] Cerapan separa tidak boleh dihantar.
- [ ] Draf kekal selepas muat semula.
- [ ] Tiga cerapan perintis sepadan dengan kiraan manual.

### F3
- [ ] Enam laporan boleh dicetak A4.
- [ ] Pengesahan Pengetua mengunci rekod.
- [ ] Laporan eksekutif diterima Pengetua.

### F4
- [ ] 60 guru × 2 kitaran = 120 rekod tanpa pendua.
- [ ] Konflik pencerap disekat.
- [ ] Jadual semula direkod.

### F5
- [ ] Lighthouse/axe lulus.
- [ ] Offline selepas lawatan pertama.
- [ ] Keyboard-only lengkap.

### F6
- [ ] UAT 100%.
- [ ] Latihan dijalankan.
- [ ] Sign-off Pengetua.
