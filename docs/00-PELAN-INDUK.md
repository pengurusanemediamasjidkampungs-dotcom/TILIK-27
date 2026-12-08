# 00 — Pelan Induk TILIK 27

**Sistem Cerapan PdP SMK Jugra**

| Perkara | Maklumat |
|---|---|
| Status | Draf untuk kelulusan Pengetua |
| Versi | 1.0 |
| Tarikh | 9 Disember 2026 |
| Pemilik | Pengetua SMK Jugra |
| Pengendali | PK Pentadbiran / Penyelaras |
| Klasifikasi | SULIT — kegunaan dalaman sekolah |
| Platform | Peranti sekolah Windows 10/11, Chrome/Edge |
| Data | IndexedDB setempat + sandaran JSON |

---

## 1. Tujuan dokumen

Dokumen ini ialah **pelan induk** untuk menjadikan TILIK 27 sistem yang benar-benar sedia digunakan oleh seorang Pengetua sekolah KPM — bukan sekadar demo teknikal.

Pelan ini menjawab lima soalan:

1. Apa yang ada sekarang?
2. Apa yang pengetua perlukan?
3. Apa jurangnya?
4. Bagaimana menutup jurang itu?
5. Bagaimana kita tahu sistem sudah benar-benar sedia?

---

## 2. Matlamat akhir

> **Pengetua boleh merancang, mencerap, mengesahkan, melaporkan dan menyandarkan data PdP sekolah dengan yakin — pada satu peranti sekolah, tanpa internet, tanpa data keluar, dan laporan yang boleh ditandatangani.**

Takrif “sedia guna”:

| Dimensi | Takrif |
|---|---|
| Fungsi | Semua aliran teras lengkap: daftar → jadual → cerap → sahkan → lapor → sandar |
| Data | Tiada kehilangan data; sandaran dan pemulihan diuji |
| Keselamatan | Data setempat, akses peranti terkawal, jejak audit |
| Laporan | Laporan rasmi A4/PDF dengan kepala surat, logo, tandatangan |
| Kebolehgunaan | Pengetua boleh guna sendiri selepas latihan 60 minit |
| Kebolehpercayaan | Tiada ralat konsol; tiada regresi pada aliran kritikal |
| Dokumentasi | Panduan pengguna, sandaran, pemulihan dan penyelesaian masalah |
| Sokongan | Ada pemilik, jadual sandaran, dan pelan rollback |

---

## 3. Skop

### 3.1 Dalam skop v1.0

- Satu peranti: satu peranti sekolah milik Pengetua.
- Tiada pemindahan data antara peranti dalam operasi harian.
- Daftar guru, pencerap dan panitia.
- Jadual cerapan mengikut kitaran.
- Pencerapan berasaskan instrumen rasmi.
- Pengesahan dan penguncian laporan oleh Pengetua.
- Laporan individu, guru, panitia dan eksekutif sekolah.
- Cetakan A4/PDF dan eksport CSV.
- Sandaran, pemulihan, audit dan tetapan sekolah.
- PWA asas untuk kegunaan luar talian (fasa akhir).

### 3.2 Luar skop v1.0

- Log masuk berbilang pengguna sebenar.
- Penyegerakan awan atau pelayan luar.
- Aplikasi mudah alih native.
- Chatbot.
- Data murid.
- Integrasi terus dengan sistem KPM (EMIS/SAPS) — tiada API awam yang dibenarkan.
- Tandatangan digital kriptografi.

> Perkara luar skop boleh dipertimbangkan dalam v1.1/v2.0, tetapi **hanya selepas v1.0 stabil**.

---

## 4. Prinsip reka bentuk

1. **Config-first** — nama, menu, kitaran, medan, instrumen dan rubrik daripada `config/`.
2. **Tiada hardcode** — teks UI, entiti dan medan tidak ditanam dalam komponen.
3. **Setempat sepenuhnya** — tiada panggilan rangkaian luar.
4. **Audit tambah-sahaja** — tiada rekod dipadam; guna `active:false` atau `arkib`.
5. **Laporan dahulu** — setiap ciri mesti menyumbang kepada laporan yang boleh ditandatangani.
6. **Cetak First** — reka bentuk skrin menyokong A4, bukan sebaliknya.
7. **Aksesibiliti** — 412px, 48px sentuh, fokus kelihatan, kontras WCAG AA.
8. **Uji sebelum dakwa** — tiada “siap” tanpa bukti ujian.
9. **Satu perubahan pada satu masa** — kecil, boleh balik, direkod.
10. **Manusia di tengah** — Pengetua mengesahkan; sistem tidak membuat keputusan.

---

## 5. Seni bina ringkas sasaran

```text
+--------------------------- PERANTI SEKOLAH ---------------------------+
| Chrome / Edge                                                         |
|                                                                       |
|  index.html                                                           |
|    |                                                                  |
|    +--> core/app.js (router, config, nav)                             |
|           |                                                           |
|           +--> core/components.js (UI)                                |
|           +--> core/scoring.js    (kira skor - fungsi tulen)          |
|           +--> core/validate.js   (semakan data)                      |
|           +--> core/audit.js      (jejak audit)                       |
|           +--> core/backup.js     (sandaran / pulih)                  |
|           +--> core/reports.js    (laporan / cetakan)                 |
|           +--> core/store.js ---> IndexedDB                           |
|                                                                       |
|  config/app.json | entities.json | instruments/*.json                 |
|  manifest.webmanifest | sw.js (offline)                               |
+-----------------------------------------------------------------------+
        |                                      |
        v                                      v
  Cetakan A4 / PDF                    Sandaran JSON (folder setempat)
```

---

## 6. Fasa pelaksanaan

| Fasa | Fokus | Anggaran | Output utama | Gerbang |
|---|---|---|---|---|
| F0 | Penemuan & keputusan | 2 hari | Skop, instrumen, format laporan | Pengetua sahkan |
| F1 | Asas kukuh | 5 hari | Audit, sandaran, validasi, ujian | Backup/restore lulus |
| F2 | Instrumen rasmi | 6 hari | Scorer rubrik, draf/hantar | 3 cerapan perintis tepat |
| F3 | Laporan & analisis | 7 hari | 6 laporan teras (+1 pilihan), PDF/CSV | Cetakan A4 diterima |
| F4 | Jadual & aliran kerja | 4 hari | Pratonton jadual, konflik | 116 rekod tanpa konflik |
| F5 | UX, aksesibiliti, PWA | 4 hari | Offline, mudah alih, WCAG | Lighthouse/axe lulus |
| F6 | UAT, latihan, go-live | 4 hari | Latihan, panduan, sign-off | UAT 100% lulus |

```text
Minggu          1   2   3   4   5   6   7   8
F0 Penemuan     ##
F1 Asas             ####
F2 Instrumen            #####
F3 Laporan                  #####
F4 Jadual                       ####
F5 UX/PWA                           ####
F6 UAT/Go-live                          ####
```

**Jalur kritikal:** F0 → F2 → F3 → F6. F1 boleh berjalan selari dengan F0 selepas keputusan teknikal.

**MVP Kitaran 1:** F0 + F1(P0) + F2 + F3(asas) + F6 = 18–22 hari orang.

---

## 7. Peta dokumen

| Dokumen | Kandungan |
|---|---|
| [01-STRUKTUR-SEMASA.md](01-STRUKTUR-SEMASA.md) | Kod, fail, seni bina dan kecacatan semasa |
| [02-KEPERLUAN-PENGETUA.md](02-KEPERLUAN-PENGETUA.md) | Persona, keperluan fungsi/bukan fungsi, konteks KPM |
| [03-JURANG-ANALISIS.md](03-JURANG-ANALISIS.md) | Jurang P0/P1/P2 dan tindakan |
| [04-SENI-BINA-SASARAN.md](04-SENI-BINA-SASARAN.md) | Seni bina satu peranti, modul sasaran |
| [05-MODEL-DATA.md](05-MODEL-DATA.md) | Entiti, medan, validasi, migrasi, sandaran |
| [06-ALIRAN-KERJA.md](06-ALIRAN-KERJA.md) | Aliran setup, jadual, cerapan, pengesahan, laporan |
| [07-REKA-BENTUK-UI.md](07-REKA-BENTUK-UI.md) | Wireframe, navigasi, aksesibiliti |
| [08-LAPORAN-CETAKAN.md](08-LAPORAN-CETAKAN.md) | Jenis laporan, susun atur A4, PDF/CSV |
| [09-KESELAMATAN-PRIVASI.md](09-KESELAMATAN-PRIVASI.md) | Ancaman, kawalan, had sebenar, PDPA/KPM |
| [10-PELAN-UJIAN.md](10-PELAN-UJIAN.md) | Ujian unit, smoke, UAT, kriteria keluar |
| [11-PELAKSANAAN-GO-LIVE.md](11-PELAKSANAAN-GO-LIVE.md) | Jadual, RACI, latihan, rollback, sokongan |
| [12-RISIKO-KEPUTUSAN.md](12-RISIKO-KEPUTUSAN.md) | Daftar risiko dan keputusan terbuka |
| [13-GLOSARI.md](13-GLOSARI.md) | Istilah KPM dan teknikal |
| [14-PERSEDIAAN-PENGETUA.md](14-PERSEDIAAN-PENGETUA.md) | Arahan dan checklist persediaan Pengetua sebelum ujian |
| [CHECKLIST-PERSEDIAAN-PENGETUA.txt](CHECKLIST-PERSEDIAAN-PENGETUA.txt) | Senarai semak cetak persediaan |
| [SEMAKAN-GO-LIVE.txt](SEMAKAN-GO-LIVE.txt) | Senarai semak cetak |
| [SOALAN-PENGETUA.txt](SOALAN-PENGETUA.txt) | Soalan mesyuarat |

---

## 8. Keputusan yang menentukan bentuk sistem

| ID | Keputusan | Pilihan | Cadangan | Kesan jika lambat |
|---|---|---|---|---|
| D1 | Peranti | Satu peranti sekolah; tiada pemindahan antara peranti | **Dikunci untuk v1.0** | Seni bina mudah, risiko rendah |
| D2 | Instrumen rasmi | Fail KPM/sekolah | Terima sebelum F2 | F2/F3 tersekat |
| D3 | Format laporan | Contoh lama + letterhead | Terima sebelum F3 | Cetakan tidak rasmi |
| D4 | Kitaran/tarikh | Kalendar sekolah | Sahkan sebelum F1 | Jadual tidak realistik |
| D5 | Tempoh simpan | 1/3/5 tahun | **3 tahun** | Dasar arkib tidak jelas |
| D6 | Klasifikasi | TERHAD/SULIT | **SULIT** | Risiko privasi |
| D7 | Lokasi sandaran | Folder setempat pada peranti | **Folder setempat** | Risiko kegagalan peranti diterima |

---

## 9. Definisi siap (ringkas)

Sistem boleh diisytiharkan **sedia guna** apabila:

- [ ] Semua keperluan P0 dalam [03-JURANG-ANALISIS.md](03-JURANG-ANALISIS.md) ditutup.
- [ ] Ujian unit dan UAT dalam [10-PELAN-UJIAN.md](10-PELAN-UJIAN.md) lulus.
- [ ] Sandaran dan pemulihan dibuktikan pada peranti sekolah.
- [ ] Laporan individu dan eksekutif dicetak pada A4 dan diterima Pengetua.
- [ ] Tiada ralat konsol pada semua halaman.
- [ ] Panduan pengguna, sandaran dan pemulihan siap.
- [ ] Latihan dijalankan; Pengetua menandatangani penerimaan.
- [ ] Pelan rollback dan sokongan aktif.

Senarai penuh: [SEMAKAN-GO-LIVE.txt](SEMAKAN-GO-LIVE.txt).

---

## 10. Langkah seterusnya

1. **Mesyuarat 30 minit** — jawab D1–D7 menggunakan [SOALAN-PENGETUA.txt](SOALAN-PENGETUA.txt).
2. **Kumpul bahan** — instrumen rasmi, senarai guru/pencerap, logo, contoh laporan, kalendar kitaran.
3. **Sediakan peranti** — peranti sekolah, akaun Windows, BitLocker, Chrome/Edge, folder sandaran.
4. **Kelulusan bertulis** — Pengetua sahkan skop dan jalur masa.
5. **Mula F1** — audit, sandaran, validasi dan pembetulan P0.

> Tiada kod aplikasi diubah oleh dokumen ini. Sebarang perubahan kod memerlukan kelulusan dan dijalankan satu langkah pada satu masa.
