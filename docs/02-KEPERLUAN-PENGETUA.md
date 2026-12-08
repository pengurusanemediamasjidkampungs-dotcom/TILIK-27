# 02 — Keperluan Pengetua & Konteks KPM

**Sistem Cerapan PdP SMK Jugra**

Dokumen ini mentakrifkan apa yang Pengetua perlukan, bukan apa yang kod lakukan sekarang.

---

## 1. Persona

### 1.1 Pengetua — pemilik sistem

| Aspek | Keterangan |
|---|---|
| Peranan | Pemilik data, pengesah laporan, pembuat keputusan |
| Matlamat | Tahu status cerapan, sahkan laporan, lihat trend panitia |
| Masa | 10–20 minit sehari; lebih semasa kitaran cerapan |
| Kemahiran | Pengguna Office biasa; bukan juruteknik |
| Peranti | Peranti sekolah Windows |
| Kebimbangan | Data hilang, laporan tidak rasmi, data bocor, sistem rumit |

### 1.2 PK / Pencerap

| Aspek | Keterangan |
|---|---|
| Peranan | Menjalankan cerapan dan mengisi skor |
| Matlamat | Cepat merekod, jelas rubrik, boleh sambung kemudian |
| Peranti | Peranti sekolah |
| Kebimbangan | Borang panjang, skor tersalah simpan, tiada tanda selesai |

### 1.3 Guru

| Aspek | Keterangan |
|---|---|
| Peranan | Menerima laporan dan maklum balas |
| Matlamat | Faham skor, kekuatan dan penambahbaikan |
| Peranti | Menerima PDF bercetak |
| Kebimbangan | Skor tidak telus, laporan lambat |

### 1.4 Operator data

| Aspek | Keterangan |
|---|---|
| Peranan | Mendaftar guru/pencerap, menyediakan jadual, sandaran |
| Matlamat | Import pantas, tiada pendua, sandaran berkala |
| Kebimbangan | Nama berulang, fail rosak, tiada panduan |

---

## 2. Kerja utama (Jobs To Be Done)

| ID | Apabila… | Saya mahu… | Supaya… |
|---|---|---|---|
| J1 | Sesi cerapan bermula | lihat siapa belum dicerap | tiada guru terlepas |
| J2 | Guru baharu masuk | tambah dan jadualkan dengan cepat | cerapan tidak tertangguh |
| J3 | Pencerap menjalankan cerapan | skor item dengan rubrik jelas | penilaian konsisten |
| J4 | Cerapan selesai | semak dan sahkan | laporan boleh dipercayai |
| J5 | Mesyuarat panitia | lihat ringkasan panitia | keputusan berasaskan data |
| J6 | Hujung kitaran | cetak laporan rasmi | dokumen untuk fail sekolah |
| J7 | Hujung bulan | sandar data | tiada kehilangan |
| J8 | Tahun baharu | arkib tahun lama, mula bersih | sejarah kekal |
| J9 | Audit/pertanyaan | lihat siapa ubah apa | akauntabiliti |
| J10 | Peranti rosak | pulih pada peranti yang sama selepas set semula | operasi berterusan |

---

## 3. Keperluan fungsi

Keutamaan: **M** = mesti (go-live), **S** = sebaiknya, **C** = cadangan.

| ID | Keperluan | Keutamaan | Fasa |
|---|---|---|---|
| FR-01 | Tetapan identiti sekolah: nama, logo, alamat, tahun, Pengetua | M | F1 |
| FR-02 | Daftar guru: nama, panitia, jawatan, aktif | M | F1 |
| FR-03 | Import guru daripada CSV/TSV dengan pemetaan lajur | M | F1 |
| FR-04 | Daftar pencerap: nama, jawatan, peranan | M | F1 |
| FR-05 | Kesan pendua nama (tanpa bezakan huruf besar/kecil) | M | F1 |
| FR-06 | Arkib guru/pencerap (`active:false`), bukan padam | M | F1 |
| FR-07 | Jana jadual guru × kitaran dengan pratonton | M | F4 |
| FR-08 | Tetapkan tarikh, masa, tempat dan pencerap | M | F4 |
| FR-09 | Kesan konflik pencerap/guru pada slot sama | M | F4 |
| FR-10 | Jadualkan semula dengan sebab dan audit | S | F4 |
| FR-11 | Senarai cerapan boleh ditapis status/kitaran/panitia | M | F2 |
| FR-12 | Pilih instrumen aktif; versi lama kekal | M | F2 |
| FR-13 | Papar rubrik setiap skor (0–max) | M | F2 |
| FR-14 | Wajib skor semua item sebelum hantar | M | F2 |
| FR-15 | Simpan draf automatik; sambung semula | M | F2 |
| FR-16 | Hantar → status `dihantar`; kunci daripada edit | M | F2 |
| FR-17 | Pengetua sahkan → status `disahkan`; rekod nama/tarikh | M | F3 |
| FR-18 | Buka kunci dengan sebab + audit (khas) | S | F3 |
| FR-19 | Laporan individu A4 dengan kepala surat dan tandatangan | M | F3 |
| FR-20 | Laporan ringkasan guru merentas kitaran | M | F3 |
| FR-21 | Laporan panitia (bilangan, purata, band) | M | F3 |
| FR-22 | Laporan eksekutif sekolah satu halaman | M | F3 |
| FR-23 | Jadual cerapan mingguan boleh cetak | S | F4 |
| FR-24 | Cetak PDF melalui pelayar; susun atur A4 | M | F3 |
| FR-25 | Eksport CSV (guru, cerapan, ringkasan) | S | F3 |
| FR-26 | Sandaran JSON dengan metadata dan versi skema | M | F1 |
| FR-27 | Pulih: pilih ganti/gabung, validasi, pratonton | M | F1 |
| FR-28 | Sandaran automatik sebelum pulih | M | F1 |
| FR-29 | Peringatan sandaran (hari terakhir + bilangan perubahan) | M | F1 |
| FR-30 | Audit tambah-sahaja: siapa, bila, apa, sebelum/selepas | M | F1 |
| FR-31 | Papar audit boleh ditapis | S | F3 |
| FR-32 | Carian dan tapis guru/cerapan | M | F1 |
| FR-33 | PWA: pasang, offline, kemas kini | S | F5 |
| FR-34 | Mod paparan sahaja untuk mesyuarat | C | F5 |
| FR-35 | Halaman bantuan dan penyelesaian masalah | M | F6 |
| FR-36 | Validasi medan dan integriti rujukan | M | F1 |
| FR-37 | Tanda klasifikasi “SULIT” pada laporan | M | F3 |
| FR-38 | Papan pemuka: lewat, belum sah, kemajuan kitaran | M | F3 |
| FR-39 | Tahun baharu: arkib, kekal sejarah | S | F4 |
| FR-40 | Keyboard penuh, fokus jelas, 48px sentuh | M | F5 |

---

## 4. Keperluan bukan fungsi

| ID | Keperluan | Sasaran | Cara sahkan |
|---|---|---|---|
| NFR-01 | Integriti data | Tiada rekod hilang selepas 100 operasi | Ujian beban + audit |
| NFR-02 | Prestasi | Halaman < 1s pada 60 guru/500 cerapan | Ukur DevTools |
| NFR-03 | Kebolehgunaan | Pengetua selesai 5 tugas tanpa bantuan | UAT |
| NFR-04 | Aksesibiliti | WCAG AA; fokus kelihatan; 48px | axe/Lighthouse + manual |
| NFR-05 | Keserasian | Chrome/Edge terkini; Windows 10/11 | Ujian peranti sasaran |
| NFR-06 | Privasi | Tiada panggilan rangkaian luar | Audit Network tab |
| NFR-07 | Keselamatan | CSP, escape, validasi backup | Semakan kod + ujian |
| NFR-08 | Kebolehselenggaraan | Fail < 250 baris; config-first | Semakan kod |
| NFR-09 | Kebolehujian | Fungsi tulen diasingkan; `node --test` | Laporan ujian |
| NFR-10 | Mudah alih | Salin folder, jalan; tiada pemasangan | Ujian profil pelayar bersih |
| NFR-11 | Kualiti cetakan | A4, tiada jadual terpotong | Cetak 6 laporan |
| NFR-12 | Luar talian | Semua halaman berfungsi tanpa internet | Matikan Wi-Fi |
| NFR-13 | Kebolehpulihan | Pulih < 15 minit pada profil baharu peranti yang sama | Latihan pemulihan |
| NFR-14 | Kebolehauditan | Setiap mutasi ada rekod | Ujian mutasi |
| NFR-15 | Dokumentasi | Panduan pengetua/pencerap/sandaran | Semakan dokumen |
| NFR-16 | Bahasa | Bahasa Melayu KPM; istilah konsisten | Semakan UI |
| NFR-17 | Skala | 100 guru, 10 kitaran, 1000 cerapan | Ujian data sintetik |
| NFR-18 | Sokongan | Ada pemilik, jadual, rollback | Pelan go-live |
| NFR-19 | Sandaran | Harian/mingguan + sebelum naik taraf | Daftar sandaran |
| NFR-20 | Tiada awan | Tiada telemetri, CDN, font luar | Audit rangkaian |

---

## 5. Konteks KPM dan tadbir urus

### 5.1 Klasifikasi data

| Data | Klasifikasi | Akses |
|---|---|---|
| Skor dan catatan cerapan | SULIT | Pengetua, pencerap, guru berkenaan |
| Senarai guru/pencerap | TERHAD | Pengetua, PK, operator |
| Instrumen dan rubrik | TERHAD | Pencerap, pengetua |
| Laporan agregat sekolah | SULIT | Pengetua, PK |
| Sandaran JSON | SULIT | Pengetua / operator sandaran |

> Sekolah perlu mengesahkan klasifikasi mengikut dasar KPM semasa. Dokumen ini mengesyorkan **SULIT** kerana data prestasi individu guru.

### 5.2 Prinsip PDPA yang relevan

1. **Tujuan terhad** — data hanya untuk pemantauan PdP, bukan penilaian luar konteks.
2. **Minimum** — hanya nama, panitia, jawatan, skor dan catatan diperlukan.
3. **Ketepatan** — guru boleh semak laporan sendiri.
4. **Penyimpanan terhad** — cadangan 3 tahun, kemudian arkib/padam terkawal.
5. **Keselamatan** — peranti terkunci, sandaran setempat, tiada awan.
6. **Akses** — hanya pihak berkenaan; elak edaran terbuka.
7. **Pelupusan** — fail lama dipadam secara selamat dengan rekod.

### 5.3 Prinsip operasi KPM

- Sistem ini **alat dalaman sekolah**, bukan sistem rasmi KPM.
- Ia menyokong pemantauan PdP dan penyediaan bukti untuk mesyuarat/audit dalaman.
- Ia tidak menggantikan sistem HRMIS, EMIS, SAPS atau instrumen rasmi KPM.
- Sebarang laporan rasmi mesti disemak dan ditandatangani Pengetua.
- Tiada data murid disimpan.

### 5.4 Kawalan peranti

| Kawalan | Keperluan |
|---|---|
| Akaun Windows | Akaun sekolah khas, kata laluan kukuh |
| Penyulitan cakera | BitLocker diaktifkan |
| Skrin | Kunci automatik ≤ 5 minit |
| Pelayar | Chrome/Edge terkini; tiada extension tidak sah |
| Rangkaian | Jalankan setempat; tiada port forwarding |
| Sandaran | Folder setempat pada peranti; dilindungi akaun Windows |
| Cetakan | Dokumen SULIT diambil segera dari pencetak |

---

## 6. Kriteria penerimaan Pengetua

Pengetua boleh menandakan “sedia” apabila:

- [ ] Saya boleh lihat bilangan guru belum dicerap dalam **satu skrin**.
- [ ] Saya boleh sahkan laporan dan tahu **siapa** yang mengesahkannya.
- [ ] Saya boleh cetak laporan individu dan eksekutif dengan **kepala surat, logo dan ruang tandatangan**.
- [ ] Saya boleh lihat ringkasan **panitia** tanpa membuka setiap rekod.
- [ ] Saya boleh pulihkan data pada peranti yang sama selepas set semula dalam **15 minit**.
- [ ] Saya tahu **di mana** data disimpan dan **siapa** boleh akses.
- [ ] Saya boleh guna sistem tanpa internet.
- [ ] Saya tidak perlu menghubungi juruteknik untuk tugas harian.
- [ ] Tiada data keluar dari peranti sekolah.

---

## 7. Andaian

- Bilangan guru: 50–70.
- Pencerap: 3–5 (Pengetua, PK, guru kanan).
- Kitaran: 2–3 setahun.
- Peranti: satu peranti sekolah untuk v1.0.
- Instrumen rasmi diperoleh daripada sekolah/KPM.
- Pengetua bersedia meluangkan 2 jam untuk UAT dan 1 jam latihan.
- Sekolah menyediakan folder sandaran setempat.

---

## 8. Kebergantungan luar

| Kebergantungan | Pemilik | Tarikh perlu | Risiko jika lewat |
|---|---|---|---|
| Instrumen rasmi | PK / Pengetua | Sebelum F2 | F2/F3 tersekat |
| Senarai guru/panitia | PK Pentadbiran | Sebelum F1 | Import tidak lengkap |
| Logo & letterhead | Sekolah | Sebelum F3 | Laporan tidak rasmi |
| Kalendar kitaran | Pengetua | Sebelum F4 | Jadual tidak realistik |
| Peranti + BitLocker | ICT sekolah | Sebelum F5 | Ujian peranti tidak sahih |
| Folder sandaran | Pengetua | Sebelum F6 | Latihan pemulihan tidak lengkap |
| Contoh laporan lama | Pengetua | Sebelum F3 | Format tidak menepati |
