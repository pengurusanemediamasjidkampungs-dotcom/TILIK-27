# 07 — Reka Bentuk UI

**TILIK 27 v1.0**

---

## 1. Prinsip UI

1. **Satu skrin, satu tugas** — tiada menu bertingkat.
2. **Status sentiasa kelihatan** — draf/dihantar/disahkan.
3. **Butang utama satu sahaja** setiap skrin.
4. **Bahasa Melayu KPM** — “Cerapan”, “Pencerap”, “Kitaran”, “Pengesahan”.
5. **48px sentuh**, fokus 3px, kontras WCAG AA.
6. **Cetak bukan kejutan** — apa yang dilihat, itu yang dicetak.
7. **Tiada warna sahaja** — status guna teks + ikon.

---

## 2. Navigasi

### Desktop (≥ 720px)

```text
+--------------------------------------------------------------------------+
| T1  TILIK 27 · SMK JUGRA                    Tahun 2027        [SULIT]    |
+--------------------------------------------------------------------------+
| Dashboard   Data   Jadual   Cerapan   Laporan   Tetapan   Bantuan        |
+--------------------------------------------------------------------------+
```

### Mudah alih (≤ 719px)

```text
+------------------------+
| TILIK 27       [SULIT] |
+------------------------+
|                        |
|   kandungan skrin      |
|                        |
+------------------------+
| Dash  Data  Jadual  ⋯  |   <- 4 utama + Lagi
+------------------------+
```

Peraturan:

- Maksimum 5 item utama.
- “Lagi” mengandungi Tetapan, Bantuan, Sandaran.
- Item aktif guna `aria-current="page"`.
- Bottom nav tidak menutup kandungan; body padding.

---

## 3. Wireframe halaman

### 3.1 Dashboard

```text
+--------------------------------------------------------------------------+
| TILIK 27 · SMK JUGRA                          Tahun 2027      [SULIT]    |
+--------------------------------------------------------------------------+
| Dashboard   Data   Jadual   Cerapan   Laporan   Tetapan                 |
+--------------------------------------------------------------------------+
| Selamat datang, Pengetua.                    Kitaran: [Cerapan 1  v]    |
|                                                                          |
| +--------------+ +--------------+ +--------------+ +--------------+     |
| | 58           | | 42           | | 16           | | 78%          |     |
| | Guru         | | Disahkan     | | Belum        | | Purata       |     |
| +--------------+ +--------------+ +--------------+ +--------------+     |
|                                                                          |
| +----------------------------------+ +---------------------------------+ |
| | Kemajuan Kitaran 1               | | Tindakan Pengetua               | |
| | [##########--------] 72%         | | ! 5 belum disahkan              | |
| | 42 / 58 disahkan                 | | ! 3 cerapan lewat               | |
| |                                  | | ! Sandaran 9 hari lalu          | |
| +----------------------------------+ +---------------------------------+ |
|                                                                          |
| Jadual terdekat                                                          |
| +----------------------------------------------------------------------+ |
| | 10 Feb 2027 | Pn. Noraini | Pencerap: PK1 | 8.00 | [Lihat]           | |
| | 10 Feb 2027 | En. Lim     | Pencerap: PK2 | 9.00 | [Lihat]           | |
| +----------------------------------------------------------------------+ |
+--------------------------------------------------------------------------+
```

KPI:

| KPI | Definisi |
|---|---|
| Guru | Bilangan guru aktif |
| Disahkan | Cerapan `disahkan` bagi kitaran dipilih |
| Belum | `dirancang` + `draf` + `dihantar` |
| Purata | Purata peratus cerapan `disahkan` |

Amaran:

- Lewat: tarikh < hari ini dan status belum `disahkan`.
- Belum sah: `dihantar` > 3 hari.
- Sandaran: > 7 hari atau > 20 perubahan.

### 3.2 Data

```text
+--------------------------------------------------------------------------+
| Data                                              [Cari...]   [+ Tambah] |
+--------------------------------------------------------------------------+
| [ Guru ] [ Pencerap ]                                                    |
+--------------------------------------------------------------------------+
| Nama                     Panitia            Jawatan        Tindakan      |
| ------------------------------------------------------------------------ |
| Pn. Noraini binti Ahmad  Bahasa Melayu      Guru Kanan     [Ubah]        |
| En. Lim Wei Jie          Matematik          Guru           [Ubah]        |
| ...                                                                      |
+--------------------------------------------------------------------------+
| [Import CSV]  [Eksport CSV]  [Tunjuk arkib]                              |
+--------------------------------------------------------------------------+
```

- Carian: nama/panitia/jawatan.
- Tapis: panitia, status aktif/arkib.
- Susun: nama A–Z.
- Baris arkib dipaparkan kelabu + label “Arkib”.
- “Padam” ditukar kepada “Arkib” dengan dialog sebab.

### 3.3 Jadual

```text
+--------------------------------------------------------------------------+
| Jadual                                                                   |
| Kitaran [Cerapan 1 v]   Dari [10/02/2027]   Slot [8.00 v]   [Pratonton]  |
+--------------------------------------------------------------------------+
| Pratonton                                                                |
| 58 rekod · 0 konflik · beban 12/12/12/11/11                              |
| +----------------------------------------------------------------------+ |
| | Guru              | Pencerap | Tarikh     | Masa  | Status            | |
| | Pn. Noraini       | PK1      | 10/02/2027 | 8.00  | Dirancang         | |
| +----------------------------------------------------------------------+ |
| [Sahkan & Jana]   [Batal]                                                |
+--------------------------------------------------------------------------+
| Senarai Cerapan                                     [Tapis status v]     |
| ...                                                                      |
+--------------------------------------------------------------------------+
```

- Pratonton wajib sebelum tulis.
- Konflik disorot merah + cadangan slot.
- Selepas jana, senarai boleh ditapis.
- Butang “Jana semula” tidak memadam; hanya tambah yang tiada.

### 3.4 Cerapan

```text
+--------------------------------------------------------------------------+
| Cerapan · Pn. Noraini · Cerapan 1                    [Kembali ke Jadual] |
| Instrumen [Standard 4 PdP v1.0 v]    Tarikh [10/02/2027]                 |
+--------------------------------------------------------------------------+
| A. PERANCANGAN                                                           |
| A1  Perancangan pengajaran                              0  1  2  3 [4]   |
|     Rubrik: 0 Tiada · 4 Lengkap dan sesuai aras murid                    |
|     Bukti: [...........................................................] |
+--------------------------------------------------------------------------+
| B. PELAKSANAAN                                                           |
| B1  Penglibatan murid                                   0  1 [2] 3  4    |
| B2  Pengurusan masa                                     0  1  2 [3] 4    |
+--------------------------------------------------------------------------+
| Jumlah: 75%  Baik                          [Simpan Draf]  [Hantar]       |
+--------------------------------------------------------------------------+
```

- Skor guna kumpulan butang `aria-pressed`.
- Rubrik sentiasa kelihatan; tidak perlu hover.
- Bukti/catatan per item (pilihan).
- “Hantar” disabled sehingga lengkap + tooltip sebab.
- Selepas dihantar: paparan read-only + “Menunggu pengesahan”.

### 3.5 Laporan

```text
+--------------------------------------------------------------------------+
| Laporan                                                                  |
| Kitaran [Cerapan 1 v]     [Termasuk draf?]                               |
+--------------------------------------------------------------------------+
| +----------------+ +----------------+ +----------------+                 |
| | Individu       | | Ringkasan Guru | | Panitia        |                 |
| | Pilih rekod    | | Semua guru     | | Semua panitia  |                 |
| | [Pratonton]    | | [Pratonton]    | | [Pratonton]    |                 |
| +----------------+ +----------------+ +----------------+                 |
| +----------------+ +----------------+ +----------------+                 |
| | Eksekutif      | | Jadual Mingguan| | Kelengkapan    |                 |
| | Satu halaman   | | Ikut pencerap  | | Belum selesai  |                 |
| | [Pratonton]    | | [Pratonton]    | | [Pratonton]    |                 |
| +----------------+ +----------------+ +----------------+                 |
+--------------------------------------------------------------------------+
| [Cetak / PDF]   [Eksport CSV]                                            |
+--------------------------------------------------------------------------+
```

### 3.6 Tetapan

```text
+--------------------------------------------------------------------------+
| Tetapan                                                                  |
+--------------------------------------------------------------------------+
| Identiti Sekolah                                                         |
| Nama    [SMK Jugra....................................................]  |
| Alamat  [..............................................................]  |
| Logo    [assets/logo.png]  [Muat naik]                                   |
| Pengetua[..............................................................]  |
+--------------------------------------------------------------------------+
| Akademik                                                                 |
| Tahun   [2027]                                                           |
| Kitaran [Cerapan 1] [Cerapan 2] [+ Tambah]                               |
+--------------------------------------------------------------------------+
| Keselamatan & Sandaran                                                   |
| Klasifikasi [SULIT v]   Simpan [3 tahun v]                               |
| Peringatan sandaran: [7] hari / [20] perubahan                           |
+--------------------------------------------------------------------------+
| [Simpan Tetapan]                                                         |
+--------------------------------------------------------------------------+
```

### 3.7 Bantuan

```text
+--------------------------------------------------------------------------+
| Bantuan                                                                  |
| [Mula Pantas] [Sandaran] [Pemulihan] [Cetakan] [Masalah]                 |
| ------------------------------------------------------------------------ |
| Soalan lazim:                                                            |
| • Bagaimana import senarai guru?                                         |
| • Bagaimana cetak laporan?                                               |
| • Bagaimana pulihkan data?                                               |
| • Mengapa laporan tidak boleh dicetak?                                   |
+--------------------------------------------------------------------------+
```

---

## 4. Komponen UI

| Komponen | Guna | Nota |
|---|---|---|
| `card` | Kad KPI, laporan | Bayang pejal, garis 2px |
| `btn` | Utama/sekunder/ghost | 48px, fokus 3px |
| `badge` | Status | Teks + warna; bukan warna sahaja |
| `progress` | Kemajuan kitaran | `role="progressbar"` |
| `table` | Senarai | `caption`, `scope`, `thead` berulang |
| `tabs` | Guru/Pencerap | `role="tablist"` |
| `search` | Carian | Debounce 200ms |
| `filter` | Tapis | Simpan dalam URL? Tidak perlu |
| `dialog` | Borang/pengesahan | Trap fokus, Esc |
| `toast` | Berjaya/gagal | `aria-live="polite"` |
| `empty` | Tiada data | Sertakan tindakan |
| `skeleton` | Memuat | Elak layout shift |
| `score-group` | Skor 0..max | Arrow keys |
| `rubric` | Deskripsi skor | Sentiasa kelihatan |
| `signature` | Tandatangan | Cetak sahaja |
| `banner` | Offline/ralat | Jelas dan boleh tutup |

---

## 5. Aksesibiliti

| Keperluan | Pelaksanaan |
|---|---|
| Kontras | Semak semua token ≥ 4.5:1 |
| Fokus | `:focus-visible` 3px, offset 2px |
| Sentuh | Minimum 48×48px |
| Label | Setiap input ada `<label>` |
| Ralat | Teks + `aria-describedby`, bukan warna sahaja |
| Status | `role="status"` / `aria-live` |
| Dialog | Fokus masuk, trap, Esc, pulang fokus |
| Jadual | `<caption>`, `<th scope>` |
| Navigasi | Skip link “Langkau ke kandungan” |
| Gerakan | `prefers-reduced-motion` |
| Bahasa | `lang="ms"` |

Ujian:

- Keyboard sahaja: Tab, Shift+Tab, Enter, Space, Esc, anak panah.
- Pembaca skrin: NVDA (Windows) — sekurang-kurangnya dashboard, borang, dialog.
- Zoom 200% — tiada kandungan terpotong.
- Cetak hitam putih — status masih jelas.

---

## 6. Responsif

| Lebar | Susun atur |
|---|---|
| ≤ 411px | Satu lajur; kad; bottom nav; jadual scroll |
| 412–719px | Satu lajur; bottom nav |
| 720–1023px | Dua lajur untuk KPI; top nav |
| ≥ 1024px | Maks 1100px; top nav; sidebar pilihan |

Peraturan:

- Tiada scroll mendatar pada badan.
- Jadual lebar → `.scroll` dengan bayang tepi.
- Butang utama melekat di bawah pada mudah alih (sticky action bar).
- Cetakan tidak terjejas oleh susun atur skrin.

---

## 7. Keadaan skrin

| Keadaan | Paparan |
|---|---|
| Memuat | Skeleton kad + “Memuatkan…” |
| Kosong | Ikon + mesej + butang tindakan |
| Ralat | Mesej jelas + “Cuba lagi” + kod rujukan |
| Berjaya | Toast 3 saat |
| Offline | Banner “Anda luar talian. Data setempat masih boleh digunakan.” |
| Perubahan belum simpan | Dialog sebelum tinggalkan |
| Sesi tamat | Tidak berkenaan v1.0 (tiada login) |

Contoh mesej kosong:

- “Tiada guru. Import senarai atau tambah seorang.”
- “Tiada cerapan untuk kitaran ini. Jana jadual dahulu.”
- “Tiada laporan disahkan. Sahkan cerapan dahulu.”

---

## 8. Mikrocopy

| Konteks | Guna | Elak |
|---|---|---|
| Simpan | “Simpan” | “Submit” |
| Hantar | “Hantar Cerapan” | “Selesai” |
| Sahkan | “Sahkan Laporan” | “Approve” |
| Arkib | “Arkib” | “Padam” |
| Pulih | “Pulihkan Data” | “Restore” |
| Ralat | “Tarikh tidak sah. Guna format HH:MM.” | “Error 400” |
| Kejayaan | “Cerapan dihantar untuk pengesahan.” | “OK” |

---

## 9. Peta kekunci

| Kunci | Tindakan |
|---|---|
| `Tab` / `Shift+Tab` | Navigasi fokus |
| `Enter` / `Space` | Aktifkan butang |
| `Esc` | Tutup dialog |
| `←` / `→` | Tukar skor dalam kumpulan |
| `Ctrl+S` | Simpan draf |
| `Ctrl+P` | Cetak |
| `?` | Bantuan (pilihan) |

---

## 10. Kriteria penerimaan UI

- [ ] Pengetua boleh sampai ke laporan dalam ≤ 3 klik dari dashboard.
- [ ] Setiap skrin ada satu tindakan utama yang jelas.
- [ ] Tiada teks terpotong pada 412px.
- [ ] Keyboard-only lengkap untuk aliran cerapan.
- [ ] Kontras lulus axe.
- [ ] Cetakan A4 tidak memaparkan navigasi/butang.
- [ ] Status tidak bergantung pada warna sahaja.
