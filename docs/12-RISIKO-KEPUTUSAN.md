# 12 — Risiko dan Keputusan

**TILIK 27 v1.0 · SMK Jugra**

---

## 1. Daftar risiko

Kebarangkalian (K): R = rendah, S = sederhana, T = tinggi.
Kesan (I): R = rendah, S = sederhana, T = tinggi.

| ID | Risiko | K | I | Mitigasi | Pemilik | Status |
|---|---|---|---|---|---|---|
| R01 | Instrumen rasmi lambat diterima | T | T | Guna placeholder untuk bina UI; go-live hanya dengan instrumen rasmi | PK | Terbuka |
| R02 | Format laporan tidak menepati kehendak Pengetua | S | T | Dapatkan contoh lama; UAT cetakan awal | Pengetua | Terbuka |
| R03 | Data hilang akibat peranti rosak | S | T | Sandaran mingguan + drill pemulihan | Pengetua | Terbuka |
| R04 | Sandaran tidak dibuat secara konsisten | T | T | Peringatan dalam sistem; daftar sandaran | Pengetua | Terbuka |
| R05 | Data bocor melalui kertas/PDF | S | T | Klasifikasi SULIT, daftar edaran, pemusnahan | Pengetua | Terbuka |
| R06 | Peranti hilang/curi | S | T | BitLocker, kata laluan, kabinet | ICT | Terbuka |
| R07 | Skop berkembang (chatbot, berbilang peranti) | T | S | Kawalan perubahan; luar skop v1.0 | Pengetua | Terbuka |
| R08 | Pengetua tiada masa UAT | S | T | Jadual awal; UAT 2 jam; delegasi PK | Pengetua | Terbuka |
| R09 | Pelayar buang IndexedDB | R | T | `storage.persist()`, PWA, backup | Pembangun | Terbuka |
| R10 | Cetakan terpotong | S | S | Uji Chrome/Edge; print CSS; A4 | Pembangun | Terbuka |
| R11 | Port 8080 sibuk | S | R | `run.bat` kesan port; `stop.bat` | Pembangun | Terbuka |
| R12 | Dua tab menulis serentak | S | S | `onblocked`, amaran, muat semula | Pembangun | Terbuka |
| R13 | Ralat migrasi merosakkan data | R | T | Backup automatik; transaksi; ujian | Pembangun | Terbuka |
| R14 | Pengguna menolak sistem | S | S | Latihan, manual, sokongan | Pengetua | Terbuka |
| R15 | Kebergantungan pada seorang pembangun | T | S | Dokumentasi, git, penyerahan | Pengetua | Terbuka |
| R16 | Kuasa terputus semasa simpan | R | S | Transaksi IndexedDB; draf automatik | Pembangun | Terbuka |
| R17 | Fail backup rosak | S | T | Validasi + checksum + pelbagai salinan | Pengetua | Terbuka |
| R18 | Data guru sebenar digunakan semasa ujian | S | T | Data rekaan wajib; semak sebelum demo | Pembangun | Terbuka |

---

## 2. Matriks risiko

```text
Kesan
  T | R06 R03 R05 R01 R17 | R04 R07 R08 R09 R13 R15 R18
  S | R11 R12 R16        | R10 R14
  R |                     |
    +---------------------+-----------------------------
        R          S          T        Kebarangkalian
```

Fokus: R01, R03, R04, R05, R08, R17.

---

## 3. Keputusan terbuka

| ID | Soalan | Pilihan | Cadangan | Kesan |
|---|---|---|---|---|
| D1 | Satu peranti atau berbilang? | Satu peranti | **Satu peranti; tiada pemindahan** | Menentukan seni bina |
| D2 | Instrumen rasmi? | Fail | Terima sebelum F2 | F2/F3 tersekat |
| D3 | Format laporan? | Contoh | Ikut format sekolah | Cetakan |
| D4 | Kitaran/tarikh? | Kalendar | 2 kitaran | Jadual |
| D5 | Tempoh simpan? | 1/3/5 tahun | **3 tahun** | Arkib |
| D6 | Klasifikasi? | TERHAD/SULIT | **SULIT** | Privasi |
| D7 | Lokasi sandaran? | Folder setempat | **Folder setempat pada peranti** | Risiko |
| D8 | Guru lihat laporan sendiri? | Ya/Tidak | **Ya, PDF** | Tadbir urus |
| D9 | Word export? | Ya/Tidak | **PDF dahulu; Word pilihan** | Skop |
| D10 | PWA? | Ya/Tidak | **Ya** | Offline |
| D11 | Chatbot? | Ya/Tidak | **Tidak** | Skop |
| D12 | Mod paparan sahaja? | Ya/Tidak | **Ya (kecil)** | Mesyuarat |

---

## 4. Andaian

1. Bilangan guru 50–70; pencerap 3–5; kitaran 2–3.
2. Satu peranti sekolah untuk v1.0.
3. Windows 10/11, Chrome/Edge terkini, 8 GB RAM.
4. Tiada internet semasa penggunaan.
5. Pengetua pemilik data; PK membantu operasi.
6. Instrumen rasmi daripada sekolah/KPM.
7. Logo dan letterhead boleh diperoleh.
8. Data disimpan 3 tahun.
9. Sandaran ke folder setempat pada peranti.
10. Tiada data murid.

---

## 5. Kebergantungan

| Kebergantungan | Pemilik | Tarikh | Kesan jika lewat |
|---|---|---|---|
| Instrumen rasmi | PK | Sebelum F2 | F2/F3 tersekat |
| Senarai guru | PK | Sebelum F1 | Import tidak lengkap |
| Logo/letterhead | Sekolah | Sebelum F3 | Laporan tidak rasmi |
| Kalendar kitaran | Pengetua | Sebelum F4 | Jadual tidak realistik |
| Peranti + BitLocker | ICT | Sebelum F5 | Ujian tidak sahih |
| Folder sandaran | Pengetua | Sebelum F6 | Drill gagal |
| Contoh laporan | Pengetua | Sebelum F3 | Format tidak menepati |
| Kebenaran UAT | Pengetua | Sebelum F6 | Go-live lewat |

---

## 6. Keputusan yang sudah dicadangkan

| ID | Keputusan | Sebab |
|---|---|---|
| K01 | Kekal HTML/CSS/JS tulen | Tiada build, mudah alih, tiada supply-chain |
| K02 | Kekal IndexedDB | Setempat, pantas, tiada pelayan |
| K03 | Satu peranti v1.0 | Paling selamat, paling murah |
| K04 | Cetak PDF melalui pelayar | Tiada pustaka, output setia |
| K05 | Tiada login v1.0 | Kawalan peranti lebih realistik |
| K06 | Audit rantaian hash | Tambah integriti tanpa pelayan |
| K07 | Arkib ganti padam | Kekal sejarah, patuh dasar |
| K08 | Instrumen berversi | Laporan lama kekal sah |
| K09 | PWA di F5 | Offline tanpa internet |
| K10 | Chatbot keluar skop | Tiada nilai untuk pengetua |

---

## 7. Perubahan keputusan

| Tarikh | ID | Perubahan | Sebab | Oleh |
|---|---|---|---|---|
| — | — | — | — | — |

---

## 8. Semakan

Daftar ini disemak:

- Selepas F0 (keputusan awal).
- Selepas F3 (risiko laporan).
- Sebelum F6 (go/no-go).
- Selepas 2 minggu go-live.
- Setiap tahun akademik.
