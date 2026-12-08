# 11 — Pelaksanaan dan Go-Live

**TILIK 27 v1.0 · SMK Jugra**

---

## 1. Ringkasan jadual

| Fasa | Fokus | Hari | Tarikh cadangan | Pemilik |
|---|---|---:|---|---|
| F0 | Penemuan & keputusan | 2 | 10–11 Dis 2026 | Pengetua |
| F1 | Asas kukuh | 5 | 15–19 Dis 2026 | Pembangun |
| F2 | Instrumen rasmi | 6 | 22–31 Dis 2026 | PK + Pembangun |
| F3 | Laporan & analisis | 7 | 2–9 Jan 2027 | Pembangun |
| F4 | Jadual & aliran kerja | 4 | 12–16 Jan 2027 | Pembangun |
| F5 | UX, aksesibiliti, PWA | 4 | 19–23 Jan 2027 | Pembangun |
| F6 | UAT, latihan, go-live | 4 | 26–30 Jan 2027 | Pengetua + Pembangun |

**Go-live sasaran:** 2 Februari 2027 (sebelum Kitaran 1).

> Andaian: PK dan Pengetua boleh memberi maklum balas dalam tempoh cuti sekolah. Jika tidak, F2/F3 beralih ke minggu pertama Januari dan go-live menjadi 9–16 Februari 2027.

---

## 2. Gantt

```text
Minggu          1   2   3   4   5   6   7   8   9
F0 Penemuan     ##
F1 Asas             ####
F2 Instrumen            #####
F3 Laporan                  #####
F4 Jadual                       ####
F5 UX/PWA                           ####
F6 UAT/Go-live                          ####
                  |   |   |   |   |   |   |   |   |
                                UAT-1       UAT-2   Go-live
```

---

## 3. Perincian fasa

### F0 — Penemuan (2 hari)

| # | Tugas | Output | Pemilik |
|---|---|---|---|
| F0-1 | Mesyuarat Pengetua | D1–D7 diputuskan | Pengetua |
| F0-2 | Kumpul instrumen rasmi | Fail JSON/Word | PK |
| F0-3 | Kumpul senarai guru/pencerap | CSV | PK |
| F0-4 | Kumpul logo/letterhead/contoh laporan | Fail | Sekolah |
| F0-5 | Tetapkan kalendar kitaran | Tarikh | Pengetua |
| F0-6 | Sahkan peranti & folder sandaran | Peranti + folder | ICT |
| F0-7 | Tulis `docs/KEPUTUSAN.md` | Rekod keputusan | Pembangun |
| F0-8 | Lengkapkan checklist persediaan | Borang A + checklist | Pengetua/PK |

Gerbang: Pengetua menandatangani skop dan checklist persediaan ([14-PERSEDIAAN-PENGETUA.md](14-PERSEDIAAN-PENGETUA.md)).

### F1 — Asas kukuh (5 hari)

| # | Tugas | Fail | Kriteria |
|---|---|---|---|
| F1-1 | `git init`, `.gitignore`, tag baseline | root | Commit pertama |
| F1-2 | Betulkan `run.bat` (8080, bind local), `stop.bat` | `run.bat`, `stop.bat`, `tools/server.ps1` | Ujian port | Selesai |
| F1-3 | Teks UI ke `app.ui` | `config/app.json`, komponen | Tiada teks UI ditanam |
| F1-4 | Entiti/medan daripada config | `components.js` | Tukar config tidak rosak |
| F1-5 | `repo.js` + audit | `core/repo.js`, `audit.js` | Setiap mutasi diaudit |
| F1-6 | Arkib ganti padam | `components.js`, `repo.js` | Tiada `delete` |
| F1-7 | Validasi + pendua | `core/validate.js` | Ujian unit |
| F1-8 | Backup envelope + pulih | `core/backup.js` | Drill lulus |
| F1-9 | Peringatan sandaran | dashboard | Kiraan hari |
| F1-10 | `onblocked`, `storage.persist()` | `store.js` | Dua tab |
| F1-11 | Escape atribut + CSP | `index.html`, komponen | Uji backup jahat |
| F1-12 | Ujian unit | `tests/logic.test.mjs` | Semua lulus |

Gerbang: backup/restore + audit + ujian unit.

### F2 — Instrumen rasmi (6 hari)

| # | Tugas | Output | Kriteria |
|---|---|---|---|
| F2-1 | Tukar instrumen rasmi ke JSON | `pdp-rasmi-v1.json` | PK sahkan |
| F2-2 | Daftar versi/status | `index.json` | v1 aktif |
| F2-3 | Papar rubrik | `scorer` | Semua skor ada deskripsi |
| F2-4 | Bukti per item | `itemCatatan` | Disimpan |
| F2-5 | Draf automatik | `scorer` | Tahan muat semula |
| F2-6 | Wajib lengkap sebelum hantar | `scoring.js` | Ujian |
| F2-7 | Kunci selepas hantar | `repo.js` | Tiada edit |
| F2-8 | 3 cerapan perintis | data ujian | Kiraan manual sama |

Gerbang: 3 cerapan perintis tepat.

### F3 — Laporan (7 hari)

| # | Tugas | Output | Kriteria |
|---|---|---|---|
| F3-1 | Enjin laporan | `core/reports.js` | Templat berulang |
| F3-2 | Laporan individu | L1 | A4, tandatangan |
| F3-3 | Ringkasan guru | L2 | Trend kitaran |
| F3-4 | Ringkasan panitia | L3 | Agregat betul |
| F3-5 | Eksekutif | L4 | Satu halaman |
| F3-6 | Jadual + kelengkapan | L5/L6 | Boleh cetak |
| F3-7 | Pengesahan Pengetua | status | Kunci + audit |
| F3-8 | CSV | `data.js` | Excel selamat |
| F3-9 | Print CSS | `print.css` | Tiada terpotong |
| F3-10 | Tunggu fon/logo sebelum cetak | `reports.js` | Logo muncul |
| F3-11 | Papan pemuka tindakan | `dashboard` | Lewat/belum sah |

Gerbang: 6 laporan dicetak dan diterima.

### F4 — Jadual (4 hari)

| # | Tugas | Output | Kriteria |
|---|---|---|---|
| F4-1 | Pratonton jadual | `scheduler` | Tiada tulisan |
| F4-2 | Konflik | `validate.js` | Disekat |
| F4-3 | Beban pencerap | pratonton | Seimbang |
| F4-4 | Jadual semula | dialog | Sebab + audit |
| F4-5 | Tahun baharu | tetapan | Sejarah kekal |
| F4-6 | Ujian 120 rekod | data ujian | 0 pendua |

Gerbang: 120 rekod tanpa konflik.

### F5 — UX/PWA (4 hari)

| # | Tugas | Output | Kriteria |
|---|---|---|---|
| F5-1 | Manifest + SW | `manifest`, `sw.js` | Boleh pasang |
| F5-2 | Cache versi | `sw.js` | Kemas kini |
| F5-3 | Responsif 412px | CSS | Tiada potong |
| F5-4 | Keyboard | UI | Lengkap |
| F5-5 | Kontras/axe | CSS | Lulus |
| F5-6 | Token CSS | `base.css` | Tiada nilai mentah |
| F5-7 | Mod lihat | `?mod=lihat` | Tiada butang edit |

Gerbang: Lighthouse/axe + offline.

### F6 — UAT/Go-live (4 hari)

| # | Tugas | Output | Kriteria |
|---|---|---|---|
| F6-1 | UAT Pengetua/PK | Borang UAT | 100% lulus |
| F6-2 | Betulkan P0/P1 | Kod | 0 terbuka |
| F6-3 | Latihan | Sesi + cheat sheet | Kehadiran |
| F6-4 | Panduan | `docs/PANDUAN-*` | Lengkap |
| F6-5 | Drill pemulihan | Profil baharu peranti sama | < 15 min |
| F6-6 | Sign-off | Surat | Pengetua |
| F6-7 | Go-live | Kitaran 1 | Sokongan |

Gerbang: sign-off + backup drill.

---

## 4. RACI

| Aktiviti | Pengetua | PK | Pembangun | ICT | Guru |
|---|---|---|---|---|---|
| Skop & keputusan | A | C | R | I | I |
| Instrumen rasmi | A | R | C | — | I |
| Senarai guru | A | R | C | — | I |
| Pembangunan | I | C | R | C | — |
| UAT | A | R | C | I | C |
| Latihan | A | R | R | C | I |
| Go-live | A | R | R | C | I |
| Sandaran | A | R | C | C | — |
| Sokongan | I | C | R | C | — |

A = accountable, R = responsible, C = consulted, I = informed.

---

## 5. Latihan

### 5.1 Pengetua (60 minit)

1. Dashboard dan maksud KPI (10 min).
2. Semak dan sahkan laporan (15 min).
3. Cetak individu/eksekutif (15 min).
4. Sandaran dan pemulihan (15 min).
5. Soal jawab (5 min).

### 5.2 Pencerap (90 minit)

1. Jadual dan tugasan (15 min).
2. Rubrik dan skor (30 min).
3. Draf dan hantar (15 min).
4. Amalan dengan data ujian (20 min).
5. Soal jawab (10 min).

### 5.3 Guru (30 minit)

1. Menerima dan memahami laporan (15 min).
2. Maklum balas dan tindakan (10 min).
3. Soal jawab (5 min).

### 5.4 Bahan

- Satu helaian “Mula Pantas” (A4).
- Video 5 minit (pilihan).
- Data ujian untuk latihan.
- Nombor hubungan sokongan.

---

## 6. Go-live

### 6.1 Sebelum

- [ ] Backup penuh.
- [ ] Versi dikunci (tag Git).
- [ ] UAT selesai.
- [ ] Latihan selesai.
- [ ] Peranti dan folder sandaran sedia.
- [ ] Pencetak diuji.
- [ ] Nombor sokongan diedarkan.

### 6.2 Hari go-live

1. Pasang folder versi baharu.
2. Jalankan `run.bat`.
3. Semak 8 halaman.
4. Import data sebenar (jika belum).
5. Buat sandaran pertama.
6. Cetak satu laporan ujian.
7. Mula Kitaran 1.

### 6.3 Selepas

- Semak harian minggu pertama.
- Semak audit.
- Kumpul maklum balas.
- Betulkan P1 segera.
- Sandaran selepas setiap kitaran.

---

## 7. Rollback

Jika go-live gagal:

```text
1. Hentikan penggunaan.
2. Sandarkan data semasa (walaupun rosak).
3. Tutup pelayar.
4. Pulihkan folder versi sebelumnya.
5. Pulihkan backup data terakhir yang sah.
6. Uji 8 halaman + 1 laporan.
7. Maklumkan pengguna.
8. Rekod punca dan tindakan.
```

Syarat:

- Folder versi sebelumnya disimpan.
- Backup sebelum naik taraf.
- Tiada data dipadam semasa rollback.

---

## 8. Sokongan

| Tempoh | Kekerapan | Tindakan |
|---|---|---|
| Minggu 1 | Harian | Semak konsol, backup, isu |
| Minggu 2–4 | 2 kali/minggu | Semak audit, laporan |
| Bulan 2–3 | Mingguan | Penyelenggaraan |
| Seterusnya | Bulanan | Sandaran + kemas kini |

Saluran:

- Nombor telefon/WhatsApp sekolah (bukan peribadi).
- E-mel rasmi sekolah.
- Log isu dalam `docs/ISU.md` (cadangan).

---

## 9. Penyerahan

Dokumen dan fail:

- [ ] Kod sumber + config.
- [ ] Instrumen rasmi + versi.
- [ ] Panduan Pengetua.
- [ ] Panduan Pencerap.
- [ ] Panduan sandaran/pemulihan.
- [ ] Senarai semak go-live.
- [ ] Daftar risiko.
- [ ] Nombor sokongan.
- [ ] Lokasi backup.
- [ ] Tag versi.

Tiada kata laluan disimpan dalam kod/dokumen.

---

## 10. Kawalan perubahan

Selepas UAT:

1. Permintaan bertulis (siapa, apa, mengapa).
2. Penilaian kesan (masa, risiko, ujian).
3. Kelulusan Pengetua.
4. Perubahan dalam cabang/tag baharu.
5. Ujian regresi.
6. Kemas kini versi + nota.
7. Maklumkan pengguna.

**Pembekuan perubahan:** 5 hari sebelum go-live, kecuali P0.

---

## 11. Semakan selepas go-live

Selepas 2 minggu:

- Adakah Pengetua boleh guna sendiri?
- Adakah laporan diterima?
- Adakah sandaran dibuat?
- Adakah isu berulang?
- Adakah latihan perlu diulang?
- Adakah skop v1.1 perlu?

Keputusan:

- Teruskan.
- Betulkan.
- Rollback.
- Tangguh kitaran berikut.
