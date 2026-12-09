# 10 — Pelan Ujian

**TILIK 27 v1.0**

> Prinsip: **tiada dakwaan “siap” tanpa bukti ujian.** Setiap fasa mempunyai kriteria keluar yang boleh disemak.
>
> Persediaan input, peranti dan protokol 100% local: [14-PERSEDIAAN-PENGETUA.md](14-PERSEDIAAN-PENGETUA.md).

---

## 1. Strategi

```text
        +---------------------------+
        |  UAT Pengetua/PK (manual) |  <- paling penting
        +---------------------------+
        |  Smoke pelayar (manual)   |
        +---------------------------+
        |  Ujian unit (node --test) |  <- fungsi tulen
        +---------------------------+
```

| Tahap | Apa | Bila | Siapa |
|---|---|---|---|
| Unit | Skor, band, validasi, CSV, tarikh, gabung | Setiap perubahan logik | Pembangun |
| Smoke | Setiap halaman, CRUD, cetak, sandaran | Setiap perubahan | Pembangun |
| UAT | Aliran sebenar sekolah | Sebelum go-live | Pengetua/PK |
| Regresi | Aliran kritikal | Sebelum setiap keluaran | Pembangun |
| Pemulihan | Backup → profil baharu peranti yang sama | 6 bulan | Pengetua/ICT |

---

## 2. Data ujian

- **Wajib data rekaan** — jangan guna data guru sebenar semasa pembangunan.
- 60 guru rekaan, 5 pencerap, 120 cerapan (2 kitaran).
- Nama: “Guru Ujian 01” … “Guru Ujian 60”.
- Panitia: 6 kategori.
- Skor: pelbagai band, termasuk sempadan 50/75/90.
- Fail backup:
  - sah (schema 2),
  - rosak (JSON tidak sah),
  - schema lama,
  - ID berniat jahat (`" onmouseover="alert(1)`),
  - rekod pendua.

Lokasi cadangan: `tests/fixtures/` (bukan dalam `data/` sebenar).

---

## 3. Ujian unit (`node --test`)

Fail: `tests/logic.test.mjs`

| ID | Ujian | Jangkaan |
|---|---|---|
| U01 | Jumlah skor berweight | 4×1 + 3×1 + 3×1 = 10 |
| U02 | Peratus | 10/12 = 83% |
| U03 | Band sempadan 90 | `Cemerlang` |
| U04 | Band sempadan 75 | `Baik` |
| U05 | Band sempadan 50 | `Sederhana` |
| U06 | Band bawah 50 | `Perlu bimbingan` |
| U07 | Skor melebihi max | Ditolak |
| U08 | Item tidak lengkap | Ditolak untuk hantar |
| U09 | Guru tiada | Ditolak |
| U10 | Tarikh tidak sah | Ditolak |
| U11 | Tarikh masa hadapan | Ditolak |
| U12 | Nama pendua (huruf besar/kecil) | Ditolak |
| U13 | Backup schema salah | Ditolak |
| U14 | Backup tiada store | Ditolak |
| U15 | Gabung: ID sama, updatedAt baharu | Rekod baharu menang |
| U16 | Gabung: ID sama, updatedAt lama | Rekod sedia ada menang |
| U17 | CSV: nilai `=1+1` | Diawali `'` |
| U18 | CSV: koma dan petikan | Dipetik betul |
| U19 | Status transition sah | `draf → dihantar` |
| U20 | Status transition haram | `dirancang → disahkan` ditolak |
| U21 | Konflik pencerap slot sama | Dikesan |
| U22 | Audit hash chain | Hash berubah jika entri diubah |

Perintah:

```bash
node --test tests/logic.test.mjs
```

Syarat: semua lulus sebelum commit.

---

## 4. Smoke pelayar

### 4.1 Setiap halaman

- [ ] Dashboard dibuka; KPI dipaparkan.
- [ ] Data: tambah guru; edit; arkib; carian.
- [ ] Data: tambah pencerap; import CSV.
- [ ] Jadual: pratonton; sahkan; senarai.
- [ ] Cerapan: pilih rekod; skor; simpan draf; hantar.
- [ ] Laporan: pratonton; cetak; CSV.
- [ ] Tetapan: simpan; muat semula; kekal.
- [ ] Bantuan: pautan berfungsi.
- [ ] Tiada ralat konsol pada setiap halaman.
- [ ] Tiada permintaan rangkaian luar (Network tab).

### 4.2 Aliran kritikal

```text
1. Tetapan -> isi sekolah
2. Data -> import 60 guru
3. Data -> tambah 5 pencerap
4. Jadual -> pratonton 120 rekod -> sahkan
5. Cerapan -> skor 1 rekod -> simpan draf -> muat semula -> sambung
6. Cerapan -> hantar
7. Laporan -> cetak individu
8. Laporan -> sahkan sebagai Pengetua
9. Laporan -> cetak eksekutif
10. Sandaran -> muat turun
11. Profil pelayar baharu -> pulih -> semak 60 guru/120 cerapan
```

### 4.3 Cetakan

- [ ] A4, margin default, Chrome dan Edge.
- [ ] Logo muncul.
- [ ] “SULIT” setiap halaman.
- [ ] Jadual panjang mengulang header.
- [ ] Tandatangan tidak terpisah.
- [ ] Tiada butang/navigasi.
- [ ] Hitam putih masih jelas.

### 4.4 Mudah alih

- [ ] 412px: tiada scroll mendatar.
- [ ] Bottom nav tidak menutup kandungan.
- [ ] Butang 48px.
- [ ] Dialog muat dalam skrin.
- [ ] Jadual boleh scroll.
- [ ] Orientasi landskap berfungsi.

### 4.5 Harness automatik dashboard

Perintah:

```bash
node tools/harness.mjs
```

Prasyarat: `run.bat` aktif di `http://127.0.0.1:8080`. Ujian menggunakan profil Chrome sementara, jadi data pengguna sebenar tidak disentuh. Liputan:

- Jam navbar 12 jam di tengah dan berdetik.
- Memo: tambah, ubah, senarai semak, cap masa ISO, kekal selepas muat semula, padam bersama item.
- Jam randik: mula, jeda, set semula dan kekal selepas muat semula.
- Kira detik: pratetap, mula, tamat, set semula dan kekal selepas muat semula.
- Waktu solat: lima waktu daripada config, highlight waktu seterusnya dengan masa diuji, kira detik berjalan, julat data dipaparkan.
- Chatbot: menu shortcut dan templat daripada config, jawapan waktu solat, draf cadangan disimpan dan boleh dimasukkan ke medan Catatan pada Cerapan, kemudian dipadam.
- Carian global: kata kunci panitia/nama/tajuk merentas guru, cerapan, aduan, memo dan item semakan (ikut induk memo), pautan halaman, dan hasil kosong yang jelas.
- Format mesej chat: markdown subset selamat (tajuk, **tebal**, *condong*, kod, senarai, jadual paip, pautan) dipaparkan tanpa simbol tertinggal; HTML berbahaya kekal teks; buih panjang tidak melimpah keluar skrin.
- Polish mudah alih: kad KPI padat, monogram brand daripada nama sekolah, FAB 56px dengan clearance bawah, dan ruang chat kosong yang padat.
- Navigasi: bar bawah 5 item utama berikon dengan keadaan aktif jelas, sheet menu berikon untuk semua halaman, dan badge kiraan Cerapan tertunggak / Aduan baharu daripada config.
- Dashboard analisis: hero tindakan seterusnya, papan kitaran/panitia/band/liputan/terkini daripada data sebenar, dan pembetulan medan panitia.
- Ketahanan data: padam lembut ke tong kitar semula (pulih/padam kekal), status sandaran terakhir, import CSV, pusingan sandaran–pulih, dan log aktiviti.
- PWA: manifes web dan service worker berdaftar.
- 412px, 360px dan 320px tanpa skrol mendatar; butang sentuh 48px; tiada ralat konsol. Jumlah semasa: 100 ujian lulus (2026-12-10).

Harness keluar dengan kod 1 jika ada kegagalan.

### 4.6 Aksesibiliti

- [ ] Tab melalui semua kawalan.
- [ ] Fokus kelihatan.
- [ ] Esc menutup dialog.
- [ ] `aria-live` mengumumkan status.
- [ ] Kontras lulus axe.
- [ ] Zoom 200% tidak memotong.

---

## 5. UAT

### 5.1 Peserta

- Pengetua (wajib).
- 2 PK/Pencerap.
- 1 guru (semak laporan).
- 1 operator data.

### 5.2 Skenario

| ID | Skenario | Langkah | Jangkaan | Lulus? |
|---|---|---|---|---|
| UAT-01 | Setup sekolah | Isi tetapan, simpan, muat semula | Nilai kekal | ☐ |
| UAT-02 | Import guru | Muat naik CSV 60 baris | Pratonton, tiada pendua, 60 direkod | ☐ |
| UAT-03 | Tambah pencerap | Tambah 5 | Senarai lengkap | ☐ |
| UAT-04 | Jana jadual | Pratonton 120 rekod | Kiraan tepat, 0 konflik | ☐ |
| UAT-05 | Konflik | Dua cerapan pencerap sama | Disekat + cadangan | ☐ |
| UAT-06 | Cerapan | Skor semua item | Peratus/band betul | ☐ |
| UAT-07 | Draf | Simpan, tutup, buka | Draf kekal | ☐ |
| UAT-08 | Hantar separa | Hantar tanpa lengkap | Ditolak dengan mesej | ☐ |
| UAT-09 | Sahkan | Pengetua sahkan | Status `disahkan`, kunci | ☐ |
| UAT-10 | Cetak individu | Cetak A4 | Rasmi, tandatangan | ☐ |
| UAT-11 | Eksekutif | Cetak | Satu halaman, tepat | ☐ |
| UAT-12 | Sandaran | Muat turun | Fail sah, counts betul | ☐ |
| UAT-13 | Pulih ganti | Profil baharu | Data sama | ☐ |
| UAT-14 | Pulih rosak | Fail rosak | Ditolak, tiada perubahan | ☐ |
| UAT-15 | Audit | Semak selepas 5 tindakan | Semua direkod | ☐ |
| UAT-16 | Tahun baharu | Tukar tahun | Sejarah kekal | ☐ |
| UAT-17 | Instrumen v2 | Aktifkan v2 | Rekod v1 kekal | ☐ |
| UAT-18 | Luar talian | Matikan Wi-Fi | Semua halaman berfungsi | ☐ |

### 5.3 Borang UAT

```text
Skenario: __________
Peserta: __________
Tarikh: __________
Lulus / Gagal: __________
Catatan: __________________________________
Tandatangan: __________
```

---

## 6. Regresi

Jalankan sebelum setiap keluaran:

1. Semua ujian unit.
2. Smoke 8 halaman.
3. Aliran kritikal 11 langkah.
4. Cetakan 3 laporan.
5. Backup/restore.
6. Tiada ralat konsol.
7. Tiada permintaan luar.

---

## 7. Tahap pepijat

| Tahap | Takrif | Tindakan |
|---|---|---|
| P0 | Kehilangan data, kebocoran, sistem tidak boleh guna | Hentikan go-live |
| P1 | Fungsi utama rosak, tiada workaround | Betulkan sebelum go-live |
| P2 | Fungsi rosak, ada workaround | Boleh go-live dengan pelan |
| P3 | Kosmetik | Backlog |

Kriteria keluar:

- 0 P0 terbuka.
- 0 P1 terbuka.
- P2 ada workaround bertulis.
- Semua UAT lulus.
- Backup/restore lulus.
- Pengetua sign-off.

---

## 8. Alat

| Alat | Guna | Keperluan |
|---|---|---|
| Node.js | `node --test` | Mesin pembangun sahaja |
| Chrome DevTools | Konsol, Network, Lighthouse | Ada |
| Edge | Ujian cetakan | Ada |
| axe DevTools | Aksesibiliti | Extension (pilihan) |
| NVDA | Pembaca skrin | Windows (pilihan) |

Tiada Playwright/Selenium diwajibkan. Jika digunakan, ia alat pembangun, bukan kebergantungan aplikasi.

---

## 9. Jadual ujian

| Fasa | Ujian | Tarikh sasaran |
|---|---|---|
| F1 | Unit + backup/restore | Minggu 2 |
| F2 | Skor + draf + hantar | Minggu 4 |
| F3 | Cetakan + pengesahan | Minggu 6 |
| F4 | Jadual + konflik | Minggu 7 |
| F5 | Aksesibiliti + offline | Minggu 8 |
| F6 | UAT penuh | Minggu 9 |

---

## 10. Bukti ujian

Simpan:

- Output `node --test`.
- Tangkapan skrin cetakan.
- Borang UAT bertandatangan.
- Fail backup ujian + checksum.
- Log audit ujian.
- Senarai pepijat + status.

Tanpa bukti, status ialah **“belum diuji”**, bukan “siap”.
