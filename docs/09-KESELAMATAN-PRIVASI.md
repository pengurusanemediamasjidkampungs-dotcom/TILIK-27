# 09 — Keselamatan dan Privasi

**TILIK 27 · Data Cerapan PdP**

> Dokumen ini menerangkan kawalan yang **boleh** dilaksanakan dalam sistem setempat, dan had yang **tidak boleh** diatasi tanpa pelayan/identiti sebenar. Kejujuran tentang had adalah sebahagian daripada keselamatan.

---

## 1. Klasifikasi data

| Data | Klasifikasi | Contoh | Akses |
|---|---|---|---|
| Skor dan catatan cerapan | **SULIT** | “B1: 2, pengurusan masa lemah” | Pengetua, pencerap, guru berkenaan |
| Laporan individu | **SULIT** | PDF guru | Pengetua, guru |
| Laporan panitia/eksekutif | **SULIT** | Purata panitia | Pengetua, PK |
| Senarai guru/pencerap | **TERHAD** | Nama, panitia | Pengetua, PK, operator |
| Instrumen/rubrik | **TERHAD** | Item dan deskriptor | Pencerap, Pengetua |
| Sandaran JSON | **SULIT** | Semua data | Pengetua / operator |
| Kod sumber | **TERHAD** | HTML/JS | Penyelenggara |

Prinsip: **label pada dokumen dan fail**, bukan hanya dalam sistem.

---

## 2. Aset dan aktor

### Aset

1. Peranti sekolah.
2. Profil pelayar dan IndexedDB.
3. Fail sandaran JSON.
4. Cetakan kertas.
5. Eksport CSV.
6. Kod sumber dan konfigurasi.

### Aktor

| Aktor | Niat | Akses |
|---|---|---|
| Pengetua | Sahkan, lapor | Penuh |
| PK/Pencerap | Cerap, skor | Rekod yang ditugaskan |
| Guru | Lihat laporan sendiri | Cetakan/PDF |
| Operator data | Daftar, sandar | Data asas |
| Pelawat | Tiada | Tiada |
| Malware | Curi/rosak | Mengikut hak pengguna |

---

## 3. Model ancaman

| ID | Ancaman | Kebarangkalian | Kesan | Kawalan |
|---|---|---|---|---|
| T1 | Peranti hilang/curi | Sederhana | Tinggi | BitLocker, kata laluan, kunci skrin, kabinet |
| T2 | Akses tanpa kebenaran | Sederhana | Tinggi | Akaun Windows khas, kunci automatik, logout |
| T3 | Data terbuka ke LAN | Sederhana | Tinggi | Bind `127.0.0.1`, firewall, tiada port forward |
| T4 | XSS melalui backup | Rendah | Tinggi | Escape atribut, sanitasi ID, CSP, validasi |
| T5 | Backup rosak/dipalsukan | Sederhana | Tinggi | Envelope, schema, hash, pratonton |
| T6 | Padam tidak sengaja | Tinggi | Tinggi | Arkib, dialog sebab, audit, sandaran |
| T7 | Kertas/PDF bocor | Sederhana | Tinggi | Klasifikasi, daftar edaran, pemusnahan selamat |
| T8 | Pelayar buang data | Rendah | Tinggi | `storage.persist()`, PWA, sandaran kerap |
| T9 | Malware/ransomware | Sederhana | Tinggi | Defender, kemas kini, tiada crack |
| T10 | Orang dalam salah guna | Rendah | Tinggi | Audit, semakan Pengetua, least privilege |
| T11 | Fail sandaran dicuri | Sederhana | Tinggi | Folder peribadi, akaun Windows, kabinet |
| T12 | Cetakan tersalah orang | Sederhana | Tinggi | Ambil segera, label nama, daftar |

---

## 4. Kawalan teknikal

### 4.1 Rangkaian

- `run.bat` mesti bind `127.0.0.1` sahaja:
  ```bat
  py -m http.server 8080 --bind 127.0.0.1
  ```
- Tiada CDN, font luar, telemetri atau panggilan API.
- CSP dalam `index.html`:
  ```html
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'self'; script-src 'self'; style-src 'self';
                 img-src 'self' data:; connect-src 'self'; object-src 'none';
                 base-uri 'none'; form-action 'self'">
  ```
- Uji: buka DevTools → Network → pastikan tiada permintaan luar.

### 4.2 Input/output

- Semua nilai pengguna melalui `esc()` sebelum `innerHTML`.
- Atribut (`data-id`, `value`, `href`) mesti di-escape.
- `innerHTML` hanya untuk templat yang dibina sistem; elak teks mentah.
- Validasi panjang medan (nama ≤ 120, catatan ≤ 2000).
- Sanitasi ID semasa pulih: hanya `[A-Za-z0-9._:-]`, maks 80 aksara.
- CSV: awalan `'` untuk `= + - @`.

### 4.3 IndexedDB

- `navigator.storage.persist()` selepas interaksi pertama.
- `onblocked` dan `onversionchange`: minta tab lain ditutup/muat semula.
- Tiada `eval`, `Function`, atau `document.write`.
- Sandaran automatik sebelum migrasi/pemulihan.

### 4.4 Audit

- Tambah sahaja.
- Rantaian hash SHA-256:
  ```text
  hash = SHA256(prevHash + "|" + at + "|" + actor + "|" + action + "|" + entityId + "|" + JSON(before) + "|" + JSON(after))
  ```
- Semakan integriti pada setiap pembukaan: jika rantaian pecah, amaran.
- Audit dieksport bersama sandaran.

### 4.5 Cetakan

- Tanda “SULIT” pada setiap halaman.
- Nama fail standard.
- Dialog cetak mengingatkan: “Dokumen SULIT. Ambil segera dari pencetak.”
- Elak cetak ke pencetak rangkaian awam.

---

## 5. Kawalan operasi

| Kawalan | Tanggungjawab | Kekerapan |
|---|---|---|
| Kunci skrin | Pengguna | Setiap kali tinggalkan |
| Sandaran | Pengetua/operator | Mingguan + selepas kitaran |
| Semak audit | Pengetua | Bulanan |
| Kemas kini Windows/Defender | ICT | Bulanan |
| Ujian pemulihan | Pengetua/ICT | Setiap 6 bulan |
| Pemusnahan kertas | Pengetua | Selepas 3 tahun |
| Semak akses | Pengetua | Setiap tahun |
| Latihan kesedaran | ICT | Setahun sekali |

---

## 6. Had sebenar sistem setempat

| Dakwaan | Realiti |
|---|---|
| “Sistem ada kata laluan” | Jika hanya prompt JS, ia bukan keselamatan; data tetap boleh dibaca melalui DevTools |
| “Data disulitkan” | IndexedDB tidak disulitkan secara lalai; BitLocker melindungi cakera, bukan pelayar terbuka |
| “Audit tidak boleh diubah” | Rantaian hash mengesan perubahan, tetapi penyerang dengan akses penuh boleh tulis semula keseluruhan rantaian |
| “Berbilang pengguna selamat” | Tanpa pelayan/identiti, peranan hanya UI; sesiapa dengan peranti boleh buka semua data |
| “Boleh diakses dari peranti lain” | Tidak disokong v1.0; akses sedemikian memerlukan pelayan dan kawalan tambahan |

**Kesimpulan:** keselamatan v1.0 bergantung pada **kawalan fizikal dan akaun Windows**, bukan pada kod.

Jika sekolah memerlukan pengesahan sebenar, pilihan:

1. **Pelayan LAN + log masuk** (Fasa 7, kos tinggi).
2. **Windows account + BitLocker + kabinet** (disyorkan v1.0).
3. **Aplikasi desktop berkunci** (di luar skop).

---

## 7. PDPA dan tadbir urus KPM

### 7.1 Prinsip

| Prinsip | Pelaksanaan |
|---|---|
| Tujuan terhad | Hanya pemantauan PdP |
| Minimum | Tiada data murid; tiada maklumat peribadi berlebihan |
| Ketepatan | Guru semak laporan; pembetulan direkod |
| Penyimpanan | 3 tahun (cadangan), kemudian arkib |
| Keselamatan | Peranti terkunci, sandaran setempat |
| Akses | Ikut peranan; dokumen SULIT |
| Pelupusan | Pemusnahan selamat + audit |

### 7.2 Notis kepada guru

Sekolah perlu memaklumkan:

- Tujuan cerapan dan penggunaan data.
- Siapa boleh melihat skor.
- Tempoh simpan.
- Cara membuat pembetulan.
- Kesan kepada penilaian prestasi (jika ada).

### 7.3 Hak akses

- Guru boleh melihat laporan sendiri.
- Guru tidak boleh melihat skor guru lain.
- Panitia hanya melihat agregat, bukan individu (kecuali diberi kuasa).
- Pengetua melihat semua.

---

## 8. Sandaran setempat

Sistem tidak menyulitkan fail JSON. Cadangan:

1. Simpan sandaran dalam folder peribadi pada peranti.
2. Folder dilindungi akaun Windows dan BitLocker.
3. Jangan simpan sandaran dalam e-mel, WhatsApp atau awan.
4. Uji pulih pada profil pelayar baharu peranti yang sama setiap 6 bulan.

Had: sandaran setempat melindungi daripada padam/rosak data, **bukan** kegagalan cakera atau peranti. Jika peranti gagal, pemulihan ialah prosedur kecemasan ICT, bukan aliran harian.

---

## 9. Insiden

### 9.1 Jika peranti hilang

1. Laporkan kepada Pengetua dan ICT serta-merta.
2. Tukar kata laluan akaun yang terlibat.
3. Pulihkan sandaran terakhir pada peranti yang sama selepas set semula; jika peranti tidak boleh dipulihkan, ICT menyediakan peranti gantian sebagai prosedur kecemasan.
4. Semak audit untuk aktiviti luar biasa.
5. Rekod insiden dan tindakan pembetulan.

### 9.2 Jika data rosak

1. Jangan tulis data baharu.
2. Sandarkan keadaan rosak (untuk siasatan).
3. Pulih daripada sandaran terakhir yang sah.
4. Semak audit dan laporan.
5. Rekod punca dan tindakan.

### 9.3 Jika dokumen bocor

1. Kenal pasti dokumen dan penerima.
2. Minta pemulangan/pemusnahan.
3. Semak daftar edaran.
4. Kuatkuasakan semula klasifikasi.
5. Rekod insiden.

---

## 10. Senarai semak keselamatan

- [ ] BitLocker aktif pada peranti.
- [ ] Akaun Windows khas + kata laluan kukuh.
- [ ] Kunci skrin ≤ 5 minit.
- [ ] `run.bat` bind `127.0.0.1`.
- [ ] Tiada port forwarding/firewall rule terbuka.
- [ ] CSP aktif; tiada ralat konsol.
- [ ] Escaping atribut disemak.
- [ ] Validasi backup diuji dengan fail rosak.
- [ ] Audit direkod untuk semua mutasi.
- [ ] Sandaran mingguan ke folder setempat.
- [ ] Ujian pemulihan 6 bulan.
- [ ] Dokumen SULIT disimpan dalam kabinet.
- [ ] Pemusnahan kertas direkod.
- [ ] Guru dimaklumkan tujuan dan hak akses.
