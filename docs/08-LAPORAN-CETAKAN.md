# 08 — Laporan dan Cetakan

**TILIK 27 v1.0**

---

## 1. Prinsip

1. **Rasmi** — kepala surat, logo, tahun, klasifikasi.
2. **Boleh ditandatangani** — ruang tandatangan tidak terpisah.
3. **A4** — margin 15mm, fon 10–11pt, hitam putih selamat.
4. **Tepat** — jumlah dan band sama dengan skrin.
5. **Sulit** — setiap halaman ditanda.
6. **Boleh diulang** — nama fail standard, data sama menghasilkan laporan sama.
7. **Tiada data murid** — hanya guru, panitia, skor dan catatan.

---

## 2. Jenis laporan

| ID | Laporan | Sumber | Kekerapan | Pengguna |
|---|---|---|---|---|
| L1 | Laporan Cerapan Individu | 1 rekod `disahkan` | Selepas setiap cerapan | Guru, Pengetua |
| L2 | Ringkasan Guru | Semua kitaran guru | Hujung kitaran/tahun | Pengetua, guru |
| L3 | Ringkasan Panitia | Semua guru dalam panitia | Mesyuarat panitia | Pengetua, ketua panitia |
| L4 | Laporan Eksekutif Sekolah | Semua rekod | Mesyuarat pengurusan | Pengetua |
| L5 | Jadual Cerapan Mingguan | Rekod `dirancang` | Mingguan | Pencerap |
| L6 | Senarai Kelengkapan | Semua rekod | Sebelum mesyuarat | Pengetua, PK |
| L7 | Tindakan Susulan (pilihan) | Rekod dengan tindakan | Bulanan | Pengetua |

---

## 3. Laporan Individu (L1)

```text
+------------------------------------------------------------------+
| [LOGO]   SMK JUGRA                              SULIT            |
|          JALAN ... , KUALA LANGAT, SELANGOR                      |
|          LAPORAN CERAPAN PENGAJARAN DAN PEMBELAJARAN             |
|          TAHUN 2027                                              |
+------------------------------------------------------------------+
| A. MAKLUMAT CERAPAN                                              |
| Guru            : Puan Noraini binti Ahmad                       |
| Panitia         : Bahasa Melayu                                  |
| Mata Pelajaran  : Bahasa Melayu                                  |
| Kelas           : 1 Amanah                                       |
| Tarikh / Masa   : 10 Februari 2027 / 8.00–9.00 pagi              |
| Pencerap        : Encik ... (PK Pentadbiran)                     |
| Instrumen       : Standard 4 PdP v1.0                            |
+------------------------------------------------------------------+
| B. SKOR                                                          |
| Domain            Item                         Skor   Max        |
| Perancangan       A1 Perancangan pengajaran      4      4         |
| Pelaksanaan       B1 Penglibatan murid           3      4         |
|                   B2 Pengurusan masa             3      4         |
| -----------------------------------------------------------------|
| Jumlah            10 / 12                       83%   Baik        |
+------------------------------------------------------------------+
| C. KEKUATAN                                                      |
| ...                                                              |
| D. PENAMBAHBAIKAN                                                |
| ...                                                              |
| E. TINDAKAN SUSULAN                                              |
| ...                                                              |
+------------------------------------------------------------------+
| Tandatangan Pencerap: __________________  Tarikh: ____________   |
| Tandatangan Guru:     __________________  Tarikh: ____________   |
| Pengesahan Pengetua:  __________________  Tarikh: ____________   |
+------------------------------------------------------------------+
| Dijana oleh TILIK 27 · 10/02/2027 · Untuk kegunaan dalaman       |
+------------------------------------------------------------------+
```

Peraturan:

- Hanya rekod `disahkan` boleh dicetak tanpa tanda “DRAF”.
- Jika `dihantar`, cetak dengan tanda air “DRAF — BELUM DISAHKAN”.
- Tandatangan mesti berada pada halaman yang sama dengan skor akhir.
- Jika kandungan melebihi satu halaman, ulang kepala surat dan “SULIT”.

---

## 4. Laporan Eksekutif (L4)

```text
+------------------------------------------------------------------+
| [LOGO]   SMK JUGRA                              SULIT            |
|          LAPORAN EKSEKUTIF CERAPAN PdP                           |
|          KITARAN 1 · TAHUN 2027                                  |
+------------------------------------------------------------------+
| 1. RINGKASAN                                                      |
| Guru aktif: 58      Cerapan disahkan: 42      Belum: 16          |
| Kadar penyiapan: 72%       Purata skor: 78% (Baik)               |
+------------------------------------------------------------------+
| 2. TABURAN BAND                                                   |
| Cemerlang   ########## 10                                         |
| Baik        #################### 20                               |
| Sederhana   ######## 8                                            |
| Perlu BIM   ## 4                                                  |
+------------------------------------------------------------------+
| 3. MENGIKUT PANITIA                                               |
| Panitia          Guru  Selesai  Purata  Band                      |
| Bahasa Melayu     8      7       81%    Baik                      |
| Matematik         7      5       76%    Baik                      |
| ...                                                               |
+------------------------------------------------------------------+
| 4. KEKUATAN SEKOLAH                                               |
| ...                                                               |
| 5. PRIORITI TINDAKAN                                              |
| 1. ...                                                            |
| 2. ...                                                            |
| 3. ...                                                            |
+------------------------------------------------------------------+
| Disediakan oleh: ____________________  Tarikh: ____________       |
| Disahkan oleh Pengetua: _____________  Tarikh: ____________       |
+------------------------------------------------------------------+
```

Peraturan:

- Satu halaman jika boleh; lampiran jika perlu.
- Tiada nama guru individu dalam laporan eksekutif (kecuali lampiran).
- Band dikira daripada skor `disahkan` sahaja.
- Nombor bulat; peratus tanpa perpuluhan.

---

## 5. Laporan Panitia (L3)

Kandungan:

1. Nama panitia, ketua panitia, bilangan guru.
2. Bilangan cerapan dirancang/disahkan.
3. Purata skor dan taburan band.
4. Kekuatan dan penambahbaikan mengikut panitia.
5. Senarai guru (nama, skor, band, status).
6. Ruang tandatangan ketua panitia dan Pengetua.

---

## 6. Laporan Guru (L2)

Kandungan:

1. Maklumat guru dan panitia.
2. Jadual kitaran: tarikh, pencerap, skor, band.
3. Graf bar ringkas (CSS/SVG) trend kitaran.
4. Kekuatan berulang.
5. Penambahbaikan berulang.
6. Tindakan susulan dan status.
7. Ruang tandatangan guru dan Pengetua.

---

## 7. Jadual Mingguan (L5)

```text
+------------------------------------------------------------------+
| SMK JUGRA · JADUAL CERAPAN PdP · MINGGU 7 · SULIT               |
+------------------------------------------------------------------+
| Tarikh   Masa    Guru             Pencerap   Tempat   Status     |
| 10/02    8.00    Pn. Noraini      PK1        BM1      Dirancang  |
| 10/02    9.00    En. Lim          PK2        M2       Dirancang  |
| 11/02    8.00    Pn. Siti         PK1        S3       Dirancang  |
+------------------------------------------------------------------+
| Dijana: 09/02/2027                                               |
+------------------------------------------------------------------+
```

---

## 8. Senarai Kelengkapan (L6)

```text
+------------------------------------------------------------------+
| STATUS KELENGKAPAN CERAPAN · KITARAN 1 · 2027                    |
+------------------------------------------------------------------+
| Belum dijadualkan (0)                                            |
| Dirancang (10)                                                   |
| Draf (3)                                                         |
| Dihantar, belum disahkan (5)                                     |
| Disahkan (42)                                                    |
| Lewat (3)                                                        |
+------------------------------------------------------------------+
| Senarai lewat:                                                   |
| Guru             Tarikh     Status      Pencerap                 |
| ...                                                              |
+------------------------------------------------------------------+
```

---

## 9. Susun atur cetakan

### CSS asas

```css
@page {
  size: A4;
  margin: 15mm 14mm 18mm;
}

@media print {
  body > *:not(#print) { display: none !important; }
  #print { display: block !important; }
  .no-print { display: none !important; }
  .page-break { break-before: page; }
  .keep { break-inside: avoid; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  a { color: inherit; text-decoration: none; }
  .rpt { font-size: 10.5pt; line-height: 1.35; }
}
```

Peraturan:

- `#print` ialah satu-satunya elemen yang dicetak.
- `window.print()` hanya selepas `document.fonts.ready` dan logo dimuat.
- Jangan bergantung pada `@page` untuk nombor halaman (Chrome tidak menyokong).
- Nombor halaman: aktifkan header/footer pelayar, atau footer manual satu halaman.
- Elak latar gelap; jimat dakwat.
- Uji pada Chrome dan Edge; tetapkan saiz A4, margin “Default”.

---

## 10. PDF, Word dan CSV

| Format | Cara | Kelebihan | Had |
|---|---|---|---|
| PDF | Cetak → Save as PDF | Setia, mudah | Bergantung pelayar |
| Kertas | Cetak terus | Rasmi, tandatangan basah | Kos dakwat |
| Word | HTML → `.doc` | Boleh edit | Format terhad |
| CSV | Eksport data | Analisis Excel | Tiada format |
| JSON | Sandaran | Lengkap | Bukan untuk bacaan |

### CSV

- UTF-8 dengan BOM untuk Excel.
- Petikan nilai yang mengandungi koma/petikan.
- **Keselamatan formula:** nilai yang bermula `=`, `+`, `-`, `@` diawali `'`.
- Nama fail: `TILIK27_2027_K1_cerapan.csv`.

### Word (pilihan)

```js
const blob = new Blob([html], { type: 'application/msword' });
```

- Guna untuk draf yang perlu diedit.
- Jangan jadikan Word sebagai format rasmi tunggal.
- Semak semula selepas dibuka dalam Word.

---

## 11. Nama fail dan filing

```text
TILIK27_2027_K1_Laporan_Guru_Noraini.pdf
TILIK27_2027_K1_Laporan_Panitia_BahasaMelayu.pdf
TILIK27_2027_K1_Laporan_Eksekutif.pdf
TILIK27_2027_K1_Jadual_Minggu07.pdf
TILIK27_2027_K1_Kelengkapan.pdf
TILIK27_sandaran_2027-02-10_1530.json
```

Filing:

```text
Dokumen TILIK 27/
├── 2027/
│   ├── Kitaran 1/
│   │   ├── Laporan Individu/
│   │   ├── Laporan Panitia/
│   │   ├── Eksekutif/
│   │   └── Jadual/
│   └── Kitaran 2/
└── Sandaran/
```

---

## 12. Pengesahan dan tandatangan

| Langkah | Siapa | Bukti |
|---|---|---|
| Skor dan catatan | Pencerap | Status `dihantar` |
| Semak dan sahkan | Pengetua | `verifiedBy`, `verifiedAt` |
| Cetak | Pengetua/PK | Audit `EXPORT` |
| Tandatangan | Pencerap, guru, Pengetua | Dokumen fizikal |
| Edaran | Pengetua | Daftar edaran (pilihan) |

Nota:

- Tandatangan digital dalam sistem hanyalah **pengesahan nama + masa**, bukan kriptografi.
- Tandatangan basah pada cetakan kekal sebagai bukti rasmi.
- Dokumen SULIT tidak diedarkan melalui WhatsApp/emel peribadi.

---

## 13. Kriteria penerimaan cetakan

- [ ] Enam jenis laporan dicetak tanpa terpotong.
- [ ] Logo dan kepala surat muncul pada halaman pertama.
- [ ] “SULIT” muncul pada setiap halaman.
- [ ] Jadual panjang mengulang `thead`.
- [ ] Blok tandatangan tidak terpisah.
- [ ] Jumlah skor sama dengan skrin.
- [ ] Cetakan hitam putih masih jelas.
- [ ] Nama fail standard.
- [ ] Tiada butang/navigasi dalam cetakan.
