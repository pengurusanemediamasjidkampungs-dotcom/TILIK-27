# 06 — Aliran Kerja

**TILIK 27 v1.0**

Semua aliran di bawah ialah **sasaran**. Kod semasa belum semua menyokongnya.

---

## 1. Peta aliran

```text
[1] Setup sekolah
      |
      v
[2] Daftar guru + pencerap
      |
      v
[3] Jana jadual (pratonton -> sahkan)
      |
      v
[4] Cerapan (draf -> hantar)
      |
      v
[5] Pengesahan Pengetua (kunci)
      |
      v
[6] Laporan (cetak/PDF/CSV)
      |
      v
[7] Sandaran berkala
      |
      +--> [8] Pemulihan (bila perlu)
      +--> [9] Tahun baharu (arkib)
      +--> [10] Naik taraf instrumen
```

---

## 2. Aliran 1 — Setup sekolah

```text
Pengetua            Sistem                  Audit
   |                  |                      |
   |-- buka Tetapan ->|                      |
   |-- isi nama sekolah, alamat, logo        |
   |-- isi nama Pengetua, tahun, kitaran     |
   |-- simpan ------->|-- validasi           |
   |                  |-- tulis tetapan      |
   |                  |-- append SETTINGS -->|
   |<-- berjaya ------|                      |
```

Kriteria:

- Nama sekolah, tahun dan sekurang-kurangnya satu kitaran wajib.
- Logo dimuatkan daripada `assets/logo.png` (disyorkan) atau muat naik (maks 200 KB).
- Perubahan direkod.

---

## 3. Aliran 2 — Daftar guru dan pencerap

### 3.1 Import CSV

```text
Operator            Sistem
   |                  |
   |-- muat naik CSV ->|
   |                  |-- baca petikan/koma
   |                  |-- petakan lajur
   |                  |-- kesan pendua
   |                  |-- pratonton + ralat baris
   |<-- pratonton ----|
   |-- sahkan ------->|
   |                  |-- tulis dalam transaksi
   |                  |-- audit setiap rekod
   |<-- ringkasan ----|
```

Format disyorkan:

```csv
nama,panitia,jawatan
"Puan Noraini binti Ahmad",Bahasa Melayu,Guru Kanan Bahasa
"Encik Lim Wei Jie",Matematik,Guru Matematik
```

Peraturan:

- Nama wajib; baris tanpa nama ditolak.
- Pendua (tanpa bezakan huruf) ditandakan, bukan ditulis.
- Panitia kosong dibenarkan tetapi diberi amaran.
- Tiada simpanan sebelum pengguna sahkan.
- Maksimum 500 baris setiap import.

### 3.2 Tambah manual

- Borang pendek: nama, panitia, jawatan.
- Selepas simpan, kekal pada borang untuk tambah seterusnya.
- `Esc` menutup tanpa simpan.

---

## 4. Aliran 3 — Jana jadual

```text
Pengetua            Sistem
   |                  |
   |-- pilih kitaran ->|
   |-- pilih guru (semua/panitia) 
   |-- pilih pencerap 
   |-- tarikh mula, hari, slot
   |-- pratonton ---->|
   |                  |-- kira beban pencerap
   |                  |-- kesan konflik
   |                  |-- kesan guru sudah ada
   |<-- pratonton ----|
   |-- sahkan ------->|
   |                  |-- tulis cerapan status dirancang
   |                  |-- audit setiap rekod
   |<-- ringkasan ----|
```

Peraturan:

- **Tiada tulisan sebelum sahkan.**
- Elak hujung minggu/cuti (config).
- Setiap pencerap tidak boleh ada dua cerapan pada slot sama.
- Setiap guru tidak boleh ada dua cerapan pada slot sama.
- Jika konflik, cadangan slot alternatif.
- Jika guru sudah ada rekod kitaran sama, langkau atau tandakan.
- Kiraan mesti tepat selepas semua tulisan selesai.

Contoh output:

```text
Kitaran: Cerapan 1
Guru: 58   Pencerap: 5
Rekod baharu: 58
Dilangkau (sudah ada): 0
Konflik: 0
Beban pencerap: 12 / 12 / 12 / 11 / 11
```

---

## 5. Aliran 4 — Cerapan

### 5.1 Mesin status

```text
dirancang
   |
   | pencerap mula
   v
draf <------------------+
   |                    |
   | semua item diskor  | simpan draf
   v                    |
dihantar                |
   |                    |
   | Pengetua sahkan    |
   v                    |
disahkan (locked)       |
   |                    |
   | buka kunci + sebab |
   +--------------------+

arkib (sebab + audit)
```

### 5.2 Urutan

```text
Pencerap            Sistem                  Audit
   |                  |                      |
   |-- pilih rekod -->|                      |
   |                  |-- muat instrumen     |
   |                  |-- papar rubrik       |
   |-- skor 0..max -->|                      |
   |-- catatan bukti->|                      |
   |-- simpan draf -->|-- tulis              |
   |                  |-- append DRAFT ----->|
   |-- hantar ------->|-- semak lengkap      |
   |                  |   jika tidak: tolak  |
   |                  |-- status dihantar    |
   |                  |-- append SUBMIT ---->|
   |<-- berjaya ------|                      |
```

Peraturan:

- Setiap item mesti ada skor dalam julat.
- Rubrik dipaparkan pada skrin yang sama.
- Draf disimpan automatik setiap 30 saat atau pada perubahan.
- `Ctrl+S` menyimpan draf.
- Hantar memerlukan pengesahan.
- Selepas dihantar, medan skor dikunci.
- Tiada data hilang jika pelayar ditutup.

### 5.3 Skrin cerapan

```text
+--------------------------------------------------------------+
| Cerapan: Pn. Noraini · Cerapan 1                             |
| Instrumen: Standard 4 PdP v1.0        Tarikh: 10/02/2027     |
+--------------------------------------------------------------+
| A. PERANCANGAN                                               |
| A1 Perancangan pengajaran                       0 1 2 3 [4]  |
|    Rubrik: 0=Tiada ... 4=Lengkap dan sesuai aras murid       |
|    Bukti: [................................................] |
+--------------------------------------------------------------+
| B. PELAKSANAAN                                               |
| B1 Penglibatan murid                            0 1 [2] 3 4  |
| B2 Pengurusan masa                              0 1 2 [3] 4  |
+--------------------------------------------------------------+
| Jumlah: 75%  Baik          [Simpan Draf]  [Hantar Cerapan]   |
+--------------------------------------------------------------+
```

---

## 6. Aliran 5 — Pengesahan Pengetua

```text
Pengetua            Sistem                  Audit
   |                  |                      |
   |-- buka Laporan ->|                      |
   |-- pilih rekod ---|                      |
   |-- semak skor ----|                      |
   |-- sahkan ------->|-- semak peranan      |
   |                  |-- semak lengkap      |
   |                  |-- verifiedBy/At      |
   |                  |-- locked = true      |
   |                  |-- append VERIFY ---->|
   |<-- berjaya ------|                      |
```

Peraturan:

- Hanya Pengetua (nama dalam tetapan) boleh mengesahkan.
- Pengesahan memerlukan semua item lengkap.
- Selepas sah, rekod tidak boleh diedit tanpa buka kunci.
- Buka kunci memerlukan sebab, direkod, dan status kembali `dihantar`.
- Laporan yang disahkan boleh dicetak dengan ruang tandatangan.

---

## 7. Aliran 6 — Laporan

```text
Pengetua            Sistem
   |                  |
   |-- pilih jenis -->|
   |   individu/guru/panitia/eksekutif/jadual/kelengkapan
   |-- pilih kitaran->|
   |-- pratonton ---->|-- bina HTML
   |                  |-- tunggu fon/logo
   |<-- pratonton ----|
   |-- cetak/PDF ---->|-- window.print()
   |                  |-- audit EXPORT
```

Peraturan:

- Laporan individu hanya untuk rekod `disahkan` (atau `dihantar` dengan tanda “DRAF”).
- Laporan agregat mengira hanya rekod `disahkan` secara lalai; tanda jika termasuk draf.
- Setiap halaman ada “SULIT”, nama sekolah, tahun, dan nombor halaman (jika boleh).
- Tandatangan tidak terpisah daripada kandungan.
- Nama fail standard.

---

## 8. Aliran 7 — Sandaran

```text
Pengetua            Sistem
   |                  |
   |-- klik Sandaran->|
   |                  |-- kumpul semua store
   |                  |-- bina sampul schema:2
   |                  |-- kira counts
   |<-- muat turun ---|
   |-- simpan folder -->|
   |                  |-- meta.lastBackupAt
   |                  |-- audit BACKUP
```

Peraturan:

- Peringatan jika > 7 hari atau > 20 perubahan.
- Sandaran sebelum pulih, sebelum naik taraf, selepas kitaran.
- Nama fail: `TILIK27_sandaran_2027-02-10_1530.json`.
- Simpan 12 bulan dalam folder sandaran setempat.

---

## 9. Aliran 8 — Pemulihan

```text
Pengetua            Sistem
   |                  |
   |-- pilih fail --->|
   |                  |-- baca saiz
   |                  |-- sahkan JSON
   |                  |-- sahkan schema
   |                  |-- sahkan entiti/medan
   |                  |-- pratonton counts
   |<-- pratonton ----|
   |-- pilih GANTI/GABUNG
   |-- sahkan ------->|
   |                  |-- sandaran automatik dulu
   |                  |-- tulis dalam transaksi
   |                  |-- audit RESTORE
   |<-- ringkasan ----|
```

Peraturan:

- **Ganti:** kosongkan store dahulu, kemudian tulis.
- **Gabung:** rekod sama ID → `updatedAt` terbaharu menang; konflik dilaporkan.
- Jika validasi gagal, tiada tulisan.
- Selepas pulih, muat semula aplikasi.
- Uji laporan pertama selepas pulih.

---

## 10. Aliran 9 — Tahun baharu

```text
Pengetua            Sistem
   |                  |
   |-- Tetapan ------>|
   |-- tahun 2028 --->|
   |-- kitaran baharu->|
   |-- sahkan ------->|
   |                  |-- rekod tahun lama kekal
   |                  |-- cerapan baharu guna tahun 2028
   |                  |-- audit SETTINGS
```

Peraturan:

- Tiada data lama dipadam.
- Laporan tahun lama masih boleh dicetak.
- Guru aktif dikekalkan; guru berpindah diarkibkan.
- Sandaran tahunan dibuat sebelum tukar tahun.

---

## 11. Aliran 10 — Naik taraf instrumen

```text
PK                  Sistem
   |                  |
   |-- fail baharu -->|
   |-- daftar ------->|-- sahkan struktur
   |                  |-- simpan versi baharu
   |                  |-- kekalkan versi lama
   |-- aktifkan ----->|-- cerapan baharu guna v2
   |                  |-- cerapan lama kekal v1
```

Peraturan:

- Jangan timpa fail instrumen lama.
- Setiap cerapan menyimpan `instrumenId` + `instrumenVersi`.
- Laporan lama guna rubrik versi asal.
- Ujian: cerapan v1 masih boleh dibuka dan dicetak selepas v2 aktif.

---

## 12. Aliran pengecualian

| Keadaan | Tindakan |
|---|---|
| Guru berpindah sekolah | Arkib `active:false`; cerapan lama kekal |
| Pencerap bertukar | Rekod lama kekal; jadual baharu guna pencerap baharu |
| Cerapan dibatalkan | Status `arkib` + sebab; tidak dipadam |
| Data rosak | Pulih daripada sandaran terakhir; audit |
| Dua tab terbuka | Tab kedua diminta muat semula; elak tulis serentak |
| Pelayar ditutup semasa draf | Draf terakhir dipulihkan |
| Port 8080 sibuk | `run.bat` papar PID pemilik dan berhenti; tidak membunuh proses itu |
| Cetakan terpotong | Guna Chrome/Edge; semak margin A4 |
| Logo tidak muncul | Pastikan `assets/logo.png` wujud; muat semula |
| Nama pendua | Gunakan nama penuh + jawatan; sistem menolak pendua |
