# 14 — Persediaan Pengetua Sebelum Sistem Digunakan

**TILIK 27 v1.0 · SMK Jugra**

> **Tujuan:** memastikan Pengetua mempunyai semua input, data, peranti dan keputusan yang diperlukan sebelum sistem diuji sepenuhnya dan digunakan untuk cerapan sebenar.
>
> **Prinsip:** **100% local** — tiada internet, tiada awan, tiada data keluar dari peranti sekolah.
>
> **Amaran status kod:** Sistem semasa mempunyai 5 halaman dan masih mempunyai jurang P0 (lihat [03-JURANG-ANALISIS.md](03-JURANG-ANALISIS.md)), termasuk instrumen contoh, audit/arkib/pengesahan yang belum lengkap. Dokumen ini menyediakan **pihak sekolah** dan menetapkan sasaran ujian v1.0 — ia bukan pengesahan kod sudah siap. Ujian dengan data guru sebenar hanya dibenarkan selepas semua P0 ditutup.

---

## 1. Jika anda hanya ada 10 minit

Lakukan enam perkara ini dahulu:

1. **Tetapkan satu peranti sekolah** untuk v1.0. Tiada pemindahan data antara peranti.
2. **Serahkan instrumen rasmi PdP** kepada pembangun: item, rubrik, pemberat, band dan versi.
3. **Serahkan contoh laporan lama**, logo dan letterhead sekolah.
4. **Tetapkan tarikh Kitaran 1 dan 2** untuk tahun 2027.
5. **Sahkan senarai guru dan pencerap** yang akan terlibat.
6. **Tetapkan folder sandaran setempat** dan orang yang bertanggungjawab.

Selepas enam perkara ini, barulah ujian penuh boleh dijadualkan.

---

## 2. Hasil akhir persediaan

Pada akhir proses ini, Pengetua akan memegang:

- [ ] Skop v1.0 yang ditandatangani.
- [ ] Instrumen rasmi berversi yang disahkan PK.
- [ ] Format laporan rasmi, logo dan letterhead.
- [ ] Kalendar kitaran 2027.
- [ ] Senarai guru, pencerap dan panitia yang telah disemak.
- [ ] Peranti sekolah yang disediakan secara local.
- [ ] Folder sandaran setempat yang dilindungi.
- [ ] Bukti ujian fungsi penuh dengan data rekaan.
- [ ] Borang UAT yang ditandatangani.
- [ ] Keputusan go/no-go bertulis.

---

## 3. Peranan

| Peranan | Siapa | Tanggungjawab utama |
|---|---|---|
| Pemilik data | Pengetua | Meluluskan skop, mengesahkan laporan, menandatangani go-live |
| Penyelaras | PK Pentadbiran | Mengumpul instrumen, data dan format laporan |
| Operator data | Guru/kerani yang dilantik | Import data, sandaran, cetak |
| Pencerap | Pengetua/PK/guru kanan | Menjalankan cerapan dan skor |
| ICT sekolah | Penyelaras ICT | Peranti, BitLocker, pencetak, folder sandaran |
| Pembangun | Pembangun sistem | Membaiki P0, menyediakan ujian, sokongan teknikal |
| Guru | Guru yang dicerap | Menyemak laporan dan maklum balas |

**Peraturan:** Pengetua tidak perlu menjadi juruteknik. Tetapi Pengetua **wajib** menguji sendiri lima tugasan teras sebelum go-live.

---

## 4. Prinsip 100% local

### 4.1 Apa maksudnya

```text
+--------------------------- PERANTI SEKOLAH ---------------------------+
|  Pelayar -> http://127.0.0.1:8080 -> fail tempatan -> IndexedDB       |
|                                                                       |
|  Tiada internet. Tiada awan. Tiada pelayan luar.                      |
|  Sandaran -> folder setempat. Cetakan -> pencetak setempat.           |
+-----------------------------------------------------------------------+
```

### 4.2 Yang dibenarkan

- Alamat rasmi: `http://127.0.0.1:8080`. Jangan tukar-tukar antara `localhost` dan `127.0.0.1` kerana data pelayar terikat pada alamat.
- Fail aplikasi dalam folder setempat.
- Sandaran dalam folder setempat yang dilindungi akaun Windows.
- Pencetak USB atau pencetak rangkaian sekolah yang tidak memerlukan internet.
- BitLocker, akaun Windows dan kata laluan peranti.
- Python 3.9+ yang telah dipasang **sebelum** ujian (standard library sahaja).

### 4.3 Yang tidak dibenarkan

- Internet semasa penggunaan.
- OneDrive, Google Drive, Dropbox atau sebarang penyegerakan awan pada folder aplikasi/sandaran.
- E-mel, WhatsApp, Telegram atau penghantaran data keluar.
- CDN, font luar, analytics atau telemetri.
- `npx` yang memuat turun pakej dari internet semasa mula.
- Akses dari peranti lain melalui LAN.
- Port forwarding, remote access atau TeamViewer/AnyDesk semasa ujian.
- Pencetak awan atau "Save to cloud".

> **Nota penting:** sandaran setempat melindungi daripada data dipadam atau rosak, tetapi **bukan** kegagalan cakera/peranti. Jika peranti gagal, pemulihan ialah prosedur kecemasan ICT. Ini had yang diterima untuk v1.0.

---

## 5. Senarai input wajib

### A. Tadbir urus dan keputusan

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| A1 | Skop v1.0 | Satu peranti, local, tiada awan, tiada data murid | Pengetua | | |
| A2 | Pemilik dan operator | Nama, jawatan, nombor hubungan rasmi | Pengetua | | |
| A3 | Klasifikasi | SULIT/TERHAD dan cara label | Pengetua | | |
| A4 | Tempoh simpan | 1/3/5 tahun + cara pelupusan | Pengetua | | |
| A5 | Dasar akses | Siapa lihat laporan guru/panitia | Pengetua | | |
| A6 | Dasar sandaran | Kekerapan, folder, orang, ujian pulih | Pengetua/ICT | | |
| A7 | Pelan insiden | Hilang, rosak, bocor, rollback | Pengetua/ICT | | |
| A8 | Jadual UAT | Tarikh, peserta, tempat | Pengetua | | |
| A9 | Notis kepada guru | Tujuan, skop, akses, tempoh simpan | Pengetua | | |

### B. Instrumen rasmi

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| B1 | Dokumen instrumen | Fail rasmi terkini | PK | | |
| B2 | Domain/item | Senarai item dan domain | PK | | |
| B3 | Rubrik | Deskripsi setiap tahap skor | PK | | |
| B4 | Pemberat | Berat setiap item/domain | PK | | |
| B5 | Band | Sempadan Cemerlang/Baik/Sederhana/Perlu Bimbingan | PK | | |
| B6 | Formula | Jumlah maksimum dan cara peratus | PK | | |
| B7 | Versi | Nama fail, tarikh, sumber | PK | | |
| B8 | Kelulusan | Tandatangan PK dan Pengetua | Pengetua | | |

**Tidak boleh mula F2 jika:** tiada rubrik, tiada pemberat, tiada band, atau instrumen hanya berbentuk imbasan kabur yang tidak boleh dibaca.

### C. Format laporan

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| C1 | Contoh laporan lama | Fail Word/PDF tahun sebelumnya | PK | | |
| C2 | Letterhead | Kepala surat rasmi sekolah | Sekolah | | |
| C3 | Logo | PNG latar lutsinar, resolusi tinggi | Sekolah | | |
| C4 | Alamat | Alamat, telefon, faks, e-mel rasmi | Sekolah | | |
| C5 | Nama Pengetua | Nama penuh dan jawatan | Pengetua | | |
| C6 | Tandatangan | Pencerap, guru, Pengetua; tarikh | Pengetua | | |
| C7 | Klasifikasi | Kedudukan "SULIT" pada setiap halaman | Pengetua | | |
| C8 | Edaran | Guru, Pengetua, panitia, fail | Pengetua | | |
| C9 | Nama fail | Contoh: `Laporan_Cerapan_NamaGuru_Kitaran1_2027.pdf` | PK | | |

### D. Kalendar dan kitaran

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| D1 | Nama kitaran | Cerapan 1, Cerapan 2 (dan 3 jika ada) | Pengetua | | |
| D2 | Tarikh mula/tamat | Setiap kitaran | Pengetua | | |
| D3 | Tempoh cerapan | Berapa minggu setiap guru | Pengetua | | |
| D4 | Tarikh larangan | Peperiksaan, cuti, program sekolah | PK | | |
| D5 | Tarikh maklum balas | Selewat-lewatnya selepas cerapan | Pengetua | | |
| D6 | Tarikh UAT/go-live | Sebelum Kitaran 1 | Pengetua | | |

### E. Data guru, pencerap dan panitia

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| E1 | Senarai guru | Nama, panitia, jawatan, status aktif | PK | | |
| E2 | Senarai pencerap | Nama, jawatan, peranan | Pengetua | | |
| E3 | Senarai panitia | Nama panitia dan ketua | PK | | |
| E4 | Pendua | Senarai nama hampir sama dan keputusan | Operator | | |
| E5 | Arkib | Guru berpindah/bersara; jangan padam | PK | | |
| E6 | Pengesahan data | Tandatangan PK/Pengetua | Pengetua | | |

**Jangan masukkan:** nombor kad pengenalan guru, data murid, maklumat perubatan keluarga, atau apa-apa data yang tidak diperlukan untuk cerapan PdP.

### F. Peranti dan persekitaran local

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| F1 | Peranti | Satu peranti sekolah, tidak dikongsi | ICT | | |
| F2 | Spesifikasi | Windows 10/11, 8 GB RAM, 5 GB ruang kosong | ICT | | |
| F3 | Pelayar | Chrome atau Edge terkini | ICT | | |
| F4 | Pencetak | A4, USB atau rangkaian setempat | ICT | | |
| F5 | Kuasa | Pengecas; UPS jika ada | ICT | | |
| F6 | Akaun Windows | Akaun khas TILIK 27, kata laluan kukuh | ICT | | |
| F7 | BitLocker | Aktif; jika edisi Windows tidak menyokong, catat had dan alternatif | ICT | | |
| F8 | Kunci skrin | 5 minit atau kurang | ICT | | |
| F9 | Defender | Aktif; Windows dikemas kini sebelum ujian | ICT | | |
| F10 | Tiada awan | Folder aplikasi/sandaran bukan dalam OneDrive | ICT | | |
| F11 | Folder | `C:\TILIK27\app` dan `C:\TILIK27\sandaran` | ICT | | |
| F12 | Python | Python 3.9+ dipasang sebelum ujian; tiada pakej pip | ICT | | |
| F13 | Pelayar bersih | Tiada sync, tiada extension yang menghantar data | ICT | | |

### G. Kesediaan sistem (pembangun)

| ID | Input | Kandungan | Siapa | Tarikh | Disahkan |
|---|---|---|---|---|---|
| G1 | P0 ditutup | Semua P0 dalam `03-JURANG-ANALISIS.md` selesai | Pembangun | | |
| G2 | Versi | Tag/versi dikunci | Pembangun | | |
| G3 | Instrumen | Instrumen rasmi dimuatkan dan berversi | Pembangun | | |
| G4 | Laporan | Templat, logo, letterhead, tandatangan | Pembangun | | |
| G5 | Audit | Setiap mutasi direkod; tambah-sahaja | Pembangun | | |
| G6 | Sandaran | Envelope, validasi, pulih, auto-backup | Pembangun | | |
| G7 | Cetakan | Print CSS A4, header berulang | Pembangun | | |
| G8 | Local | Bind `127.0.0.1:8080`; tiada LAN | Pembangun | | |
| G9 | Tiada luar | Tiada CDN/font/API/telemetri | Pembangun | | |
| G10 | Migrasi | Skema lama → baharu diuji | Pembangun | | |
| G11 | Ujian unit | `node --test` lulus | Pembangun | | |
| G12 | Data ujian | Data rekaan berasingan daripada data sebenar | Pembangun | | |

---

## 6. Arahan langkah demi langkah

### Langkah 1 — Mesyuarat keputusan (Hari 1, 60–90 minit)

**Hadir:** Pengetua, PK Pentadbiran, Penyelaras ICT, pembangun.

**Agenda:**

1. Sahkan skop satu peranti dan 100% local.
2. Tetapkan klasifikasi SULIT dan tempoh simpan 3 tahun.
3. Tetapkan dasar akses guru/panitia.
4. Tetapkan folder sandaran, kekerapan dan orang.
5. Lantik pemilik data dan operator.
6. Tetapkan tarikh UAT dan go-live.
7. Isi **Borang A** dan tandatangan.

**Output:** Borang A lengkap; keputusan D1–D12 dalam [12-RISIKO-KEPUTUSAN.md](12-RISIKO-KEPUTUSAN.md) dikemas kini.

---

### Langkah 2 — Kumpul instrumen rasmi (Hari 1–3)

**Tindakan PK:**

1. Dapatkan instrumen PdP rasmi yang digunakan sekolah/PPD/JPN.
2. Semak sama ada ia mempunyai **rubrik, pemberat, band dan formula**.
3. Jika tiada, tanya sumber rasmi. Jangan reka sendiri.
4. Serahkan fail kepada pembangun untuk ditukar ke JSON.
5. Bandingkan cetakan JSON dengan dokumen asal **item demi item**.
6. Tandatangan pengesahan; simpan salinan bercetak dalam fail SULIT.

**Nama fail cadangan:** `pdp-rasmi-2027-v1.json`

**Peraturan versi:**

- Instrumen lama tidak dipadam.
- Jika instrumen berubah, buat `v2`; rekod lama kekal menggunakan `v1`.
- Setiap laporan mesti menyatakan versi instrumen.

**Masalah biasa:**

| Masalah | Tindakan |
|---|---|
| Hanya ada PDF imbasan | Minta Word/Excel asal; jika tiada, taip semula dan sahkan |
| Tiada pemberat | Minta sumber; jangan anggap semua sama berat |
| Band berbeza | Ikut dokumen rasmi, bukan cadangan sistem |
| Item berulang | Senaraikan untuk semakan PK |
| Bahasa tidak konsisten | Kekalkan istilah rasmi; UI boleh guna istilah yang sama |

---

### Langkah 3 — Tetapkan format laporan (Hari 1–3)

**Tindakan PK:**

1. Kumpul contoh laporan lama.
2. Dapatkan logo PNG dan letterhead.
3. Tentukan bahagian laporan:
   - Identiti sekolah dan klasifikasi.
   - Nama guru, panitia, pencerap, tarikh, kitaran.
   - Versi instrumen.
   - Ringkasan skor, peratus dan band.
   - Kekuatan dan penambahbaikan.
   - Tindakan susulan.
   - Tandatangan pencerap, guru dan Pengetua.
4. Tentukan bilangan salinan dan siapa menerima.
5. Minta pembangun hasilkan **satu PDF contoh**.
6. Pengetua semak PDF bercetak, bukan hanya skrin.
7. Tandatangan kelulusan format.
8. Jika laporan dihantar ke PPD/JPN, semak keperluan format dan kelulusan mereka.

**Peraturan:**

- Laporan rasmi ialah cetakan A4 yang ditandatangani.
- Tandatangan digital tidak digunakan dalam v1.0.
- "SULIT" mesti muncul pada setiap halaman.
- Maklumat peribadi yang tidak perlu tidak dicetak.

---

### Langkah 4 — Kalendar dan data (Hari 3–5)

**Tindakan PK:**

1. Tetapkan Kitaran 1 dan 2; elak minggu peperiksaan dan cuti.
2. Tetapkan tempoh cerapan setiap guru (contoh: 3 minggu).
3. Tetapkan tarikh maklum balas (contoh: 10 hari bekerja).
4. Sediakan senarai guru dalam Excel/CSV:
   - `nama`, `panitia`, `jawatan`, `status`
   - Tiada nombor kad pengenalan.
5. Sediakan senarai pencerap:
   - `nama`, `jawatan`
6. Buang pendua dan seragamkan ejaan.
7. Tandakan guru berpindah/bersara sebagai **arkib**, bukan padam.
8. Cetak senarai akhir; Pengetua/PK tandatangan.

**Format CSV:**

- Pengekodan UTF-8.
- Baris pertama ialah tajuk lajur.
- Nilai yang mengandungi koma atau petikan mesti dipetik.
- Fail ujian mesti diasingkan daripada fail sebenar.

---

### Langkah 5 — Sediakan peranti local (Hari 5–6)

**Tindakan ICT, disaksikan Pengetua:**

1. Pilih satu peranti sekolah; label sebagai peranti TILIK 27.
2. Cipta akaun Windows khas; kata laluan kukuh; kunci skrin 5 minit.
3. Aktifkan BitLocker/penyulitan peranti; simpan kunci pemulihan di tempat selamat (bukan dalam beg peranti). Jika edisi Windows tidak menyokong, catat had dan alternatif.
4. Kemas kini Windows dan Defender **sebelum** ujian.
5. Pasang Chrome/Edge; matikan sync; buang extension yang tidak perlu.
6. Pasang Python 3.9+ sebelum ujian menggunakan pemasang yang telah disediakan; tiada pakej pip.
7. Cipta folder:
   - `C:\TILIK27\app`
   - `C:\TILIK27\sandaran`
8. Pastikan kedua-dua folder **bukan** dalam OneDrive/Google Drive.
9. Hadkan kebenaran folder kepada Pengetua dan operator.
10. Uji pencetak A4; cetak satu halaman ujian.
11. Sediakan pengecas/UPS.
12. Matikan remote access (TeamViewer/AnyDesk) selepas pemasangan.

**Ujian mula:**

1. Dwiklik `run.bat`.
2. `run.bat` memulakan pelayan pada `http://127.0.0.1:8080` dan membuka pelayar sendiri selepas pelayan sedia.
3. Jika port 8080 dipegang aplikasi lain, `run.bat` memaparkan PID dan arahan proses itu, kemudian berhenti. Ia **tidak** membunuh proses tersebut.
4. Untuk menghentikan pelayan TILIK 27, dwiklik `stop.bat`. Ia hanya menghentikan proses milik folder ini.
5. Jika `run.bat` meminta muat turun atau menggunakan `npx`, **hentikan** — itu bukan 100% local.
6. Jangan tutup tetingkap pelayan semasa menggunakan sistem.

> Alamat rasmi: `http://127.0.0.1:8080`.
>
> **Penting:** IndexedDB terikat pada alamat. Data yang dimasukkan pada alamat lain (contoh `localhost` atau port lain) tidak akan muncul pada `127.0.0.1:8080`. Jangan masukkan data sebenar sebelum alamat akhir dikunci.
>
> Jika pelayan dimulakan secara manual, gunakan: `py -3 -m http.server 8080 --bind 127.0.0.1`.

---

### Langkah 6 — Semak kesediaan sistem (Hari 6–7)

Pembangun menunjukkan, Pengetua menyaksikan:

- [ ] Semua P0 ditutup.
- [ ] Instrumen rasmi dimuatkan; versi betul.
- [ ] Laporan contoh menggunakan logo/letterhead.
- [ ] Satu perubahan ujian menghasilkan entri audit.
- [ ] Sandaran ujian boleh dipulihkan.
- [ ] Tiada permintaan rangkaian luar.
- [ ] Pelayan hanya `127.0.0.1`.
- [ ] Cetakan A4 tidak terpotong.
- [ ] Ujian unit lulus.

**Output:** catatan kesediaan sistem (bahagian G) ditandatangani dalam Borang A. Ini **bukan** kebenaran go-live.

---

### Langkah 7 — Ujian fungsi penuh dengan data rekaan (Hari 7–8)

**Data ujian:**

- 60 guru rekaan: "Guru Ujian 01" … "Guru Ujian 60".
- 5 pencerap rekaan.
- 6 panitia.
- 120 cerapan (2 kitaran).
- Termasuk kes sempadan: nama panjang, nama dengan `'`, nama dengan koma, skor 50/75/90, item tidak lengkap, tarikh masa hadapan.

**Tindakan:**

1. Guna profil pelayar baharu atau folder ujian berasingan.
2. Jalankan **Matriks Ujian** dalam bahagian 8.
3. Catat lulus/gagal dan bukti.
4. Betulkan P0/P1; ulang ujian yang gagal.
5. Jangan guna data guru sebenar.
6. Selepas ujian, kosongkan data rekaan sebelum import data sebenar.

---

### Langkah 8 — UAT Pengetua (Hari 9)

**Peraturan:** Pengetua melakukan sendiri, bukan operator.

**Lima tugasan:**

1. Buka dashboard dan jawab tiga soalan:
   - Berapa sudah dicerap?
   - Apa perlu saya buat sekarang?
   - Bila sandaran terakhir?
2. Cari guru yang belum dicerap.
3. Sahkan lima laporan.
4. Cetak satu laporan individu.
5. Buat sandaran.

**Ukur:**

- Masa.
- Bilangan ralat.
- Bantuan yang diperlukan.
- Keyakinan 1–5.

**Guru semak laporan:**

- Tiga guru membaca laporan.
- Mereka mesti boleh menyatakan skor, kekuatan dan satu penambahbaikan.

---

### Langkah 9 — Sandaran dan drill (Hari 9)

1. Buat sandaran penuh.
2. Catat nama fail dan saiz.
3. Rekod checksum SHA-256: `certutil -hashfile "nama-fail.json" SHA256`.
4. Buka profil pelayar baharu pada peranti yang sama.
5. Pulihkan sandaran.
6. Semak bilangan guru/cerapan dan satu laporan.
7. Uji fail rosak: mesti ditolak tanpa mengubah data.
8. Catat masa pemulihan; sasaran < 15 minit.
9. Simpan sandaran dalam folder setempat; tiada awan.

---

### Langkah 10 — Go/No-Go (Hari 10)

**Go jika:**

- Semua gerbang dalam bahagian 10 lulus.
- Tiada P0/P1 terbuka.
- UAT lulus.
- Drill sandaran lulus.
- Pengetua menandatangani Borang D.

**Jika go:**

1. Kunci versi.
2. Sandaran penuh.
3. Import data sebenar.
4. Sandaran kedua.
5. Cetak satu laporan ujian.
6. Umumkan Kitaran 1.
7. Aktifkan sokongan minggu pertama.

**Jika tidak:**

- Jangan import data sebenar.
- Betulkan, uji semula, tetapkan tarikh baharu.
- Rekod sebab dalam daftar isu.

---

## 7. Protokol ujian 100% local

### 7.1 Sebelum ujian

- [ ] Cabut Wi-Fi dan kabel Ethernet.
- [ ] Tutup OneDrive/Google Drive/Dropbox.
- [ ] Matikan sync pelayar; buang extension.
- [ ] Pastikan folder aplikasi/sandaran bukan dalam folder awan.
- [ ] Guna pencetak USB atau pencetak setempat.
- [ ] Pastikan Python telah dipasang sebelum internet dicabut.
- [ ] Sediakan borang dan kamera untuk bukti.

### 7.2 Semasa ujian

1. Buka `http://127.0.0.1:8080`.
2. Tekan `F12` → **Network** → tanda **Disable cache**.
3. Muat semula setiap halaman.
4. Semak setiap permintaan:
   - Dibenarkan: `127.0.0.1`, `data:`, `blob:`.
   - Dilarang: apa-apa `http://` atau `https://` ke domain luar.
5. Semak **Console**: tiada ralat merah.
6. Jalankan matriks ujian.
7. Uji dari telefon: buka `http://<IP-peranti>:8080`.
   - **Mesti gagal** atau ditolak firewall.
   - Jika berjaya, hentikan ujian dan betulkan bind/firewall.
8. Semak tiada muat turun pakej, tiada iklan, tiada font luar.

### 7.3 Selepas ujian

- [ ] Simpan tangkapan skrin Network dan Console.
- [ ] Simpan fail sandaran ujian.
- [ ] Tandatangan **Borang C — Pengisytiharan Local dan Drill**.
- [ ] Barulah sambung internet untuk kegunaan lain.
- [ ] Jangan buka data sebenar sehingga gerbang seterusnya lulus.

### 7.4 Tafsiran local

| Dibenarkan | Tidak dibenarkan |
|---|---|
| `127.0.0.1` (alamat rasmi) | Internet |
| Fail dalam folder tempatan | OneDrive/Google Drive/Dropbox |
| Pencetak USB/setempat | Pencetak awan |
| Sandaran folder setempat | E-mel/WhatsApp/Telegram |
| BitLocker/akaun Windows | Remote access semasa ujian |
| Python tempatan | `npx` yang memuat turun pakej |
| PDF disimpan setempat | "Save to cloud" |

---

## 8. Matriks ujian fungsi penuh

Tandakan `L` (lulus), `G` (gagal) atau `T` (tidak diuji). Setiap `G` mesti ada catatan.

### 8.1 Mula dan navigasi

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| S01 | Jalankan `run.bat`, buka URL | Halaman mula dibuka; tiada ralat konsol | | |
| S02 | Buka setiap halaman dalam menu | Semua halaman dibuka | | |
| S03 | Muat semula dan gunakan back/forward | Halaman kekal; tiada kehilangan data | | |
| S04 | Tutup dan buka semula pelayar | Data kekal | | |
| S05 | Tetapan: ubah nama sekolah/tahun, simpan, muat semula | Nilai kekal; audit direkod | | |
| S06 | Halaman bantuan/panduan | Dibuka; pautan berfungsi | | |

### 8.2 Data guru dan pencerap

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| D01 | Tambah guru lengkap | Rekod muncul; audit direkod | | |
| D02 | Simpan tanpa nama | Ditolak dengan mesej jelas | | |
| D03 | Tambah nama pendua (besar/kecil/huruf jarak) | Ditolak atau amaran | | |
| D04 | Edit guru | Perubahan kekal; audit direkod | | |
| D05 | Arkib guru | Rekod kekal; tidak dipadam | | |
| D06 | Carian dan tapis | Hasil tepat | | |
| D07 | Tambah pencerap | Rekod muncul | | |
| D08 | Muat turun templat CSV | Fail boleh dibuka | | |
| D09 | Import CSV dengan koma dan petikan | Nilai betul; pratonton tepat | | |
| D10 | Import CSV dengan baris rosak | Senarai ralat mengikut baris; tiada tulisan sebelum sahkan | | |
| D11 | Import pendua/tarikh tidak sah | Ditolak dengan sebab | | |
| D12 | Nama mengandungi `<img onerror=...>` | Dipaparkan sebagai teks; tiada skrip | | |
| D13 | Edit/arkib pencerap | Rekod kekal; audit direkod | | |

### 8.3 Jadual

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| J01 | Pratonton jadual | Tiada tulisan sehingga disahkan | | |
| J02 | Jana 60 guru × 2 kitaran | 120 rekod; tiada pendua | | |
| J03 | Dua cerapan pencerap sama pada slot sama | Disekat dengan cadangan | | |
| J04 | Beban pencerap | Seimbang dan dipaparkan | | |
| J05 | Jadual semula | Sebab wajib; audit direkod | | |
| J06 | Buka dua tab dan jana serentak | Tiada pendua; amaran/sekatan | | |

### 8.4 Cerapan dan skor

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| C01 | Pilih rekod cerapan | Rubrik dan item dipaparkan | | |
| C02 | Skor semua item | Jumlah/peratus betul | | |
| C03 | Skor sempadan 90/75/50 | Band betul | | |
| C04 | Skor melebihi maksimum | Ditolak | | |
| C05 | Hantar tanpa lengkap | Ditolak dengan mesej | | |
| C06 | Simpan draf, tutup, buka semula | Draf kekal | | |
| C07 | Hantar | Status bertukar; rekod dikunci | | |
| C08 | Edit selepas hantar | Disekat atau perlu sebab + audit | | |
| C09 | Instrumen v2 | Rekod v1 kekal; laporan lama sah | | |

### 8.5 Laporan dan cetakan

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| L01 | Laporan individu | A4; logo; letterhead; SULIT; tandatangan | | |
| L02 | Ringkasan guru | Trend kitaran betul | | |
| L03 | Ringkasan panitia | Agregat betul | | |
| L04 | Laporan eksekutif | Satu halaman; angka tepat | | |
| L05 | Senarai jadual | Semua rekod; tiada pendua | | |
| L06 | Senarai kelengkapan | Guru belum dicerap tepat | | |
| L07 | Eksport CSV | Formula `=1+1` tidak menjadi formula | | |
| L08 | Cetak Chrome dan Edge | Tiada terpotong; header berulang | | |
| L09 | Blok tandatangan | Tidak terpisah antara halaman | | |
| L10 | Pengesahan Pengetua | Status `disahkan`; kunci; audit | | |

### 8.6 Sandaran, pulih dan audit

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| B01 | Sandaran | Envelope, counts dan fail sah | | |
| B02 | Peringatan sandaran | Muncul selepas tempoh | | |
| B03 | Pulih ganti | Data sama; laporan sama | | |
| B04 | Pulih gabung | Rekod baharu menang; konflik disenaraikan | | |
| B05 | Fail rosak/skema salah | Ditolak; data asal tidak berubah | | |
| B06 | Auto-backup sebelum pulih | Fail dicipta sebelum tulisan | | |
| B07 | Audit setiap mutasi | Semua tindakan direkod | | |
| B08 | Cuba edit/padam audit | Disekat | | |
| B09 | Tahun baharu | Rekod lama kekal | | |
| B10 | Halaman audit: tapis/eksport | Entri betul; tiada edit/padam | | |

### 8.7 Keselamatan dan local

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| K01 | Network tab setiap halaman | Tiada permintaan domain luar | | |
| K02 | Akses dari telefon | Gagal/ditolak | | |
| K03 | XSS dalam nama/ID | Teks selamat; tiada skrip | | |
| K04 | Formula CSV | Diawali `'` | | |
| K05 | Dua tab menulis | Amaran/sekatan; tiada kehilangan | | |
| K06 | Folder sandaran | Bukan dalam folder awan | | |
| K07 | localStorage/sessionStorage | Tiada data guru | | |
| K08 | Data murid | Tiada sama sekali | | |

### 8.8 Aksesibiliti, prestasi dan cetakan

| ID | Ujian | Jangkaan | L/G | Catatan |
|---|---|---|---|---|
| A01 | Navigasi papan kekunci | Semua kawalan boleh dicapai | | |
| A02 | Fokus, Esc, `aria-live` | Berfungsi | | |
| A03 | 412px | Tiada scroll mendatar; butang 48px | | |
| A04 | Zoom 200% | Tiada kandungan terpotong | | |
| A05 | Kontras axe | Lulus WCAG AA | | |
| A06 | Prestasi 60 guru/500 cerapan | Halaman < 1s; jadual < 3s | | |
| A07 | Cetak hitam putih | Masih jelas | | |
| A08 | PWA/offline reload (jika diaktifkan) | App shell dimuat semula tanpa internet | | |

---

## 9. Ujian keberkesanan

Ujian fungsi menjawab "boleh atau tidak". Ujian keberkesanan menjawab "berguna atau tidak".

### 9.1 Lima tugasan Pengetua

| ID | Tugasan | Sasaran masa | Kriteria |
|---|---|---|---|
| E01 | Dashboard: jawab 3 soalan | < 10 saat | Jawapan tepat tanpa klik sana sini |
| E02 | Cari guru belum dicerap | < 30 saat | Senarai tepat |
| E03 | Sahkan 5 laporan | < 10 minit | 5/5 tepat; tiada bantuan |
| E04 | Cetak laporan individu | < 1 minit | Guru betul; cetakan lengkap |
| E05 | Buat sandaran | < 2 minit | Fail ditemui dan sah |

### 9.2 Kriteria lulus

- 5/5 tugasan berjaya.
- Tiada ralat yang menyebabkan kehilangan data.
- Tidak lebih 1 ralat kecil yang boleh dibetulkan sendiri.
- Keyakinan Pengetua ≥ 4/5.
- Guru faham laporan: ≥ 2/3 guru boleh nyatakan skor, kekuatan dan tindakan.

### 9.3 Soal selidik ringkas (1–5)

| # | Pernyataan | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | Saya tahu apa perlu dibuat selepas melihat dashboard | | | | | |
| 2 | Saya boleh sahkan laporan tanpa bantuan | | | | | |
| 3 | Saya yakin data tidak hilang | | | | | |
| 4 | Laporan mudah difahami | | | | | |
| 5 | Saya akan menggunakan sistem ini pada kitaran seterusnya | | | | | |

**Target:** purata ≥ 4. Jika mana-mana item ≤ 2, siasat sebelum go-live.

---

## 10. Gerbang kelulusan

| Gerbang | Syarat | Bukti | Lulus |
|---|---|---|---|
| 1 | Semua input A–F lengkap | Borang A | ☐ |
| 2 | Semua P0 dan kesediaan sistem G ditutup | Senarai P0 + ujian unit + catatan G | ☐ |
| 3 | Ujian fungsi penuh lulus | Matriks bahagian 8 | ☐ |
| 4 | UAT Pengetua lulus | Borang B + soal selidik | ☐ |
| 5 | Sandaran dan drill lulus | Borang C + fail sandaran + catatan masa pemulihan | ☐ |
| 6 | Go/no-go ditandatangani | Borang D | ☐ |

**Hentikan go-live jika:**

- Instrumen masih placeholder.
- Ada P0 terbuka.
- Ada kehilangan data.
- Ada permintaan rangkaian luar.
- Peranti lain boleh akses sistem.
- Cetakan terpotong.
- Pengetua tidak boleh menyelesaikan lima tugasan.
- Sandaran tidak boleh dipulihkan.
- Data sebenar digunakan sebelum Gerbang 3 lulus.

---

## 11. Bukti yang mesti disimpan

Simpan dalam `C:\TILIK27\bukti-ujian` (bukan awan):

- [ ] Borang A–D bertandatangan.
- [ ] Matriks ujian lengkap.
- [ ] Tangkapan skrin dashboard, cetakan dan Network tab.
- [ ] Tangkapan skrin telefon gagal akses.
- [ ] Fail sandaran ujian + checksum SHA-256.
- [ ] Output ujian unit.
- [ ] Contoh laporan bercetak.
- [ ] Log audit ujian.
- [ ] Senarai isu dan status.
- [ ] Kehadiran latihan.

**Tempoh simpan:** 3 tahun atau mengikut dasar sekolah.

---

## 12. Jika ujian gagal

| Tahap | Tindakan |
|---|---|
| P0 | Hentikan; jangan guna data sebenar; betulkan; uji semula semua |
| P1 | Betulkan sebelum go-live; uji semula bahagian terlibat + regresi |
| P2 | Workaround bertulis; Pengetua terima secara bertulis |
| Data hilang/bocor | Hentikan; simpan bukti; ikut prosedur insiden; maklum Pengetua/ICT |

**Rollback:**

1. Hentikan penggunaan.
2. Sandarkan keadaan semasa walaupun rosak.
3. Tutup pelayar.
4. Pulihkan folder versi sebelumnya.
5. Pulihkan sandaran terakhir yang sah.
6. Uji lima tugasan Pengetua.
7. Rekod punca dan tindakan.

---

## 13. Borang

### Borang A — Pengesahan input

```text
Sekolah: SMK Jugra
Tarikh: ______________

Instrumen rasmi
  Fail/versi: ______________________________
  Tarikh terima: ___________________________
  Disemak PK: ______________________________
  Diluluskan Pengetua: _____________________

Format laporan
  Contoh lama: _____________________________
  Logo: ____________________________________
  Letterhead: ______________________________
  PDF contoh diluluskan: ____________________

Kalendar
  Kitaran 1: ______________ hingga __________
  Kitaran 2: ______________ hingga __________
  Tarikh larangan: _________________________

Data
  Bilangan guru: ________  Pencerap: ________
  Pendua diselesaikan: _____________________
  Disahkan oleh: ___________________________
  Notis kepada guru: _______________________

Peranti dan sandaran
  Peranti: _________________________________
  Folder sandaran: _________________________
  Orang bertanggungjawab: __________________
  Kekerapan: _______________________________

Kesediaan sistem (G)
  P0 ditutup: Ya / Tidak
  Instrumen rasmi: _________________________
  Audit: ___________________________________
  Sandaran/pulih: __________________________
  Local (127.0.0.1): _______________________
  Cetakan A4: ______________________________

Tandatangan Pengetua: ______________________
```

### Borang B — UAT

```text
Skenario: __________________________________
Peserta: __________________________________
Tarikh: ___________________________________
Masa mula/tamat: __________________________
Bantuan diberikan: Ya / Tidak
Ralat: ____________________________________
Keputusan: Lulus / Gagal
Catatan: __________________________________

Tandatangan peserta: ______________________
Tandatangan Pengetua: _____________________
```

### Borang C — Pengisytiharan local dan rekod drill

```text
Saya mengesahkan bahawa ujian ini dijalankan secara 100% local:

[ ] Wi-Fi/Ethernet dicabut semasa ujian.
[ ] Tiada OneDrive/Google Drive/Dropbox aktif.
[ ] Tiada permintaan domain luar dalam Network tab.
[ ] Tiada data dihantar melalui e-mel/WhatsApp/Telegram.
[ ] Akses dari telefon gagal.
[ ] Sandaran disimpan dalam folder setempat.
[ ] Pencetak adalah setempat.
[ ] Tiada `npx` atau muat turun pakej semasa ujian.

Rekod drill sandaran
  Tarikh: ___________________________________
  Fail sandaran: ____________________________
  Checksum SHA-256: _________________________
  Masa mula/tamat: __________________________
  Bilangan guru/cerapan: ____________________
  Laporan disemak: __________________________
  Keputusan drill: Lulus / Gagal
  Catatan: __________________________________

Operator: __________________________________
Pengetua (saksi): __________________________
Tarikh: ___________________________________
```

### Borang D — Go/No-Go

```text
Gerbang 1: Lulus / Gagal
Gerbang 2: Lulus / Gagal
Gerbang 3: Lulus / Gagal
Gerbang 4: Lulus / Gagal
Gerbang 5: Lulus / Gagal
Gerbang 6: Lulus / Gagal

P0 terbuka: ______   P1 terbuka: ______
P2 dengan workaround: ______

Keputusan:
[ ] GO — boleh mula Kitaran 1
[ ] NO-GO — betulkan dan uji semula
[ ] GO BERSYARAT — syarat: _________________

Tarikh go-live: ____________________________
Tandatangan Pengetua: ______________________
Tandatangan PK: ____________________________
Tandatangan Pembangun: _____________________
```

---

## 14. Rujukan

- [02-KEPERLUAN-PENGETUA.md](02-KEPERLUAN-PENGETUA.md) — keperluan dan konteks KPM.
- [03-JURANG-ANALISIS.md](03-JURANG-ANALISIS.md) — senarai P0/P1/P2.
- [05-MODEL-DATA.md](05-MODEL-DATA.md) — medan data dan validasi.
- [06-ALIRAN-KERJA.md](06-ALIRAN-KERJA.md) — aliran kerja penuh.
- [08-LAPORAN-CETAKAN.md](08-LAPORAN-CETAKAN.md) — format laporan.
- [09-KESELAMATAN-PRIVASI.md](09-KESELAMATAN-PRIVASI.md) — kawalan dan had.
- [10-PELAN-UJIAN.md](10-PELAN-UJIAN.md) — strategi ujian.
- [11-PELAKSANAAN-GO-LIVE.md](11-PELAKSANAAN-GO-LIVE.md) — rollout dan sokongan.
- [12-RISIKO-KEPUTUSAN.md](12-RISIKO-KEPUTUSAN.md) — keputusan D1–D12.
- [CHECKLIST-PERSEDIAAN-PENGETUA.txt](CHECKLIST-PERSEDIAAN-PENGETUA.txt) — senarai semak cetak.
- [SEMAKAN-GO-LIVE.txt](SEMAKAN-GO-LIVE.txt) — semakan akhir go-live.

---

> **Prinsip akhir:** tiada data sebenar sehingga Gerbang 1–3 lulus; tiada go-live sehingga Gerbang 4–6 lulus. Ujian yang tidak direkod dianggap **belum diuji**.
