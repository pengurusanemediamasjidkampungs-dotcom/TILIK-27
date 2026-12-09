# Arahan Cara Guna Fail JSON Waktu Solat

**Daerah Kuala Langat, Selangor, tahun 2027 (1448-1449H)**
Sumber data: Takwim Waktu Solat Negeri Selangor 2027, Jabatan Mufti Negeri Selangor.
Persekitaran arahan: **PowerShell 7.x** (Windows). Semua arahan dijalankan dari akar projek `waktu-solat-kuala-langat`.

---

## 1. Struktur Folder

```
waktu-solat-kuala-langat/              <- akar projek (= akar repo GitHub = akar URL API)
|
+-- arahan_cara_guna_fail_json_waktu_solat.md   <- dokumen ini
|
+-- 2027/                              <- data tahunan: statik, cache sepanjang tahun
|   |
|   +-- 1_solat_fardhu.json            (~200 KB, 365 hari, 7 waktu asas)
|   +-- 2_solat_sunat_waktu_tetap.json (~300 KB, Isyraq/Dhuha/1/3 malam/rawatib)
|   +-- 3_solat_sunat_khas.json        (~1 KB, Tarawih/Aidilfitri/Aidiladha)
|   |
|   +-- bulanan/                       <- versi kecil, sebulan satu fail
|       +-- 2027_01_fardhu.json   +-- 2027_01_sunat.json
|       +-- 2027_02_fardhu.json   +-- 2027_02_sunat.json
|       +-- ...                   +-- ...
|       +-- 2027_12_fardhu.json   +-- 2027_12_sunat.json
|
+-- urgent/                            <- papan notis: fetch setiap kali app dibuka
|   |                                     (no-store, jangan cache)
|   +-- 4_solat_gerhana_urgent.json    (~0.1 KB, anda kemaskini bila ada gerhana)
|   +-- 5_solat_jenazah_urgent.json    (~0.1 KB, kosongkan selepas solat selesai)
|
+-- sumber/                            <- bahan asal, bukan untuk pengguna API
|   +-- KUALA-LANGAT-JADUAL-WAKTU-SOLAT-2027.pdf
|
+-- skrip/
    +-- jana_waktu_solat.py            <- PDF -> JSON (pdfplumber + pandas)
```

| Fail | Saiz | Bila dipanggil | Cache? |
|---|---|---|---|
| `2027\1_solat_fardhu.json` | ~200 KB | Setiap hari / sekali setahun | Ya, sepanjang tahun |
| `2027\2_solat_sunat_waktu_tetap.json` | ~300 KB | Jika perlu sunat | Ya, sepanjang tahun |
| `2027\3_solat_sunat_khas.json` | ~1 KB | Sekali | Ya, sepanjang tahun |
| `urgent\4_solat_gerhana_urgent.json` | ~0.1 KB | **Setiap kali aplikasi dibuka** | **Jangan** |
| `urgent\5_solat_jenazah_urgent.json` | ~0.1 KB | **Setiap kali aplikasi dibuka** | **Jangan** |
| `2027\bulanan\*.json` | 15-26 KB | Jika mahu fail kecil sebulan sahaja | Ya |

**Tahun 2028 nanti**, tambah folder `2028/` di sebelah `2027/`. Folder `urgent/` kekal satu sahaja.

> **Penting:** data hanya meliputi **1 Januari 2027 hingga 31 Disember 2027**. Hari ini ialah 17 November 2026, jadi carian untuk "hari ini" akan kosong. Untuk ujian, gunakan tarikh 2027 secara manual (contoh di bawah).

---

## 2. Format Setiap Fail

### 2.1 `1_solat_fardhu.json`

```json
{
  "lokasi": "Daerah Kuala Langat",
  "negeri": "Selangor",
  "hari": [
    {
      "masihi": {
        "tahun": 2027, "bulan_ke": 1, "nama_bulan": "Januari",
        "hari_ke": 1, "nama_hari": "Jumaat", "tarikh_penuh": "2027-01-01"
      },
      "hijriah": {
        "tahun": 1448, "bulan": "Rajab", "hari": 22,
        "tarikh_penuh": "22 Rajab 1448H"
      },
      "waktu": {
        "imsak": "05:54", "subuh": "06:04", "syuruq": "07:18",
        "zohor": "13:20", "asar": "16:43", "maghrib": "19:18", "isya": "20:32"
      }
    }
  ]
}
```

- Setiap entri **berdiri sendiri** (tarikh Masihi + Hijriah penuh), tidak bergantung pada objek induk.
- Semua waktu dalam format 24 jam `HH:MM`, zon masa Malaysia (UTC+8).

### 2.2 `2_solat_sunat_waktu_tetap.json`

```json
{
  "masihi":  { "...": "sama seperti fail 1" },
  "hijriah": { "...": "sama seperti fail 1" },
  "waktu_sunat": {
    "isyraq": "07:34",
    "dhuha": "07:43",
    "sepertiga_malam_terakhir": "02:54",
    "sepertiga_malam_anggaran": false,
    "rawatib": {
      "subuh_qabliyah": "Sebelum 06:04",
      "zohor_qabliyah": "Sebelum 13:20",
      "zohor_badiyah": "Selepas 13:20",
      "asar_qabliyah": "Sebelum 16:43",
      "maghrib_badiyah": "Selepas 19:18",
      "isya_badiyah": "Selepas 20:32"
    }
  }
}
```

Formula kiraan:

| Waktu | Formula |
|---|---|
| Isyraq | Syuruq + 16 minit |
| Dhuha | Syuruq + 25 minit |
| Sepertiga malam terakhir | Isya + (Subuh **esok** − Isya) × 2/3, dibundarkan ke minit terdekat |

> `sepertiga_malam_terakhir` ialah waktu **selepas tengah malam** (cth. 02:54) bagi malam yang bermula pada tarikh entri itu. Ia jatuh pada **hari kalendar berikutnya**.
> Entri `2027-12-31` bertanda `"sepertiga_malam_anggaran": true` kerana Subuh 1 Jan 2028 tiada dalam PDF (anggaran guna Subuh 1 Jan 2027).

### 2.3 `3_solat_sunat_khas.json`

Mengandungi `tahun_hijri`, `nota`, dan `senarai_solat_khas` (Tarawih, Aidilfitri, Aidiladha) dengan tarikh Masihi dan Hijriah.

| Solat | Tarikh Masihi | Tarikh Hijriah |
|---|---|---|
| Tarawih | 8 Feb 2027 hingga 9 Mac 2027 | 1 hingga 30 Ramadhan 1448H |
| Aidilfitri | 10 Mac 2027 (Rabu) | 1 Syawal 1448H |
| Aidiladha | 17 Mei 2027 (Isnin) | 10 Zulhijjah 1448H |

- Tarawih malam pertama ialah selepas Isya **7 Feb 2027** (malam 1 Ramadhan).
- Tarikh 1 Ramadhan, 1 Syawal dan 10 Zulhijjah **tertakluk kepada pengisytiharan Penyimpan Mohor Besar Raja-Raja**.
- `waktu_solat` Aidilfitri (08:30) dan Aidiladha (08:00) ialah **tetapan anda**, bukan daripada PDF. Semak dengan pengumuman rasmi.

### 2.4 `4_solat_gerhana_urgent.json` (papan notis)

Keadaan biasa (tiada gerhana):

```json
{ "status": "tiada", "kemaskini_terakhir": null, "makluman": null }
```

Keadaan aktif:

```json
{
  "status": "aktif",
  "kemaskini_terakhir": "2027-08-12T10:00:00+08:00",
  "makluman": {
    "jenis": "Gerhana Matahari (Kusuf)",
    "tarikh": "2027-08-12",
    "waktu_mula": "14:30",
    "waktu_tamat": "16:15",
    "kawasan_terlibat": ["Selangor"],
    "nota": "Solat Sunat Gerhana boleh didirikan secara berjemaah di masjid."
  }
}
```

### 2.5 `5_solat_jenazah_urgent.json` (papan notis)

Keadaan biasa:

```json
{ "status": "tiada", "kemaskini_terakhir": null, "senarai_jenazah": [] }
```

Keadaan aktif ada satu atau lebih objek dalam `senarai_jenazah` (nama, tarikh kematian, waktu solat jenazah, lokasi, nota).

---

## 3. Penggunaan dalam PowerShell 7

Semua arahan di bawah dijalankan dari folder utama:

```powershell
cd "C:\Users\rafee\Downloads\waktu-solat-kuala-langat"
```

### 3.1 Semak fail sah dan lengkap

```powershell
# Semua fail JSON mesti sah
Get-ChildItem *.json -Recurse | ForEach-Object {
    [pscustomobject]@{
        Fail = $_.FullName.Replace($PWD.Path, ".")
        Sah  = (Get-Content $_ -Raw -Encoding utf8 | Test-Json -ErrorAction SilentlyContinue)
    }
} | Format-Table -AutoSize

# Bilangan hari mesti 365
$fardhu = Get-Content .\2027\1_solat_fardhu.json -Raw -Encoding utf8 | ConvertFrom-Json
$sunat  = Get-Content .\2027\2_solat_sunat_waktu_tetap.json -Raw -Encoding utf8 | ConvertFrom-Json
$fardhu.hari.Count   # 365
$sunat.hari.Count    # 365
```

### 3.2 Baca waktu solat satu hari

```powershell
$tarikh = "2027-03-10"     # tukar ikut keperluan (format YYYY-MM-DD)

$h = $fardhu.hari | Where-Object { $_.masihi.tarikh_penuh -eq $tarikh }
$s = $sunat.hari  | Where-Object { $_.masihi.tarikh_penuh -eq $tarikh }

"{0}, {1}  |  {2}" -f $h.masihi.nama_hari, $h.masihi.tarikh_penuh, $h.hijriah.tarikh_penuh
$h.waktu | Format-List
$s.waktu_sunat | Select-Object isyraq, dhuha, sepertiga_malam_terakhir | Format-List
```

### 3.3 Fungsi "waktu solat hari ini" (guna jam masa nyata zon Malaysia)

Tampal dalam PowerShell (atau simpan dalam `$PROFILE` supaya sentiasa tersedia):

```powershell
function Get-WaktuSolat {
    param(
        [string]$Tarikh = ([TimeZoneInfo]::ConvertTimeFromUtc(
            [DateTime]::UtcNow,
            [TimeZoneInfo]::FindSystemTimeZoneById("Singapore Standard Time")).ToString("yyyy-MM-dd"))
    )
    $f = (Get-Content .\2027\1_solat_fardhu.json -Raw -Encoding utf8 | ConvertFrom-Json).hari |
         Where-Object { $_.masihi.tarikh_penuh -eq $Tarikh }
    $s = (Get-Content .\2027\2_solat_sunat_waktu_tetap.json -Raw -Encoding utf8 | ConvertFrom-Json).hari |
         Where-Object { $_.masihi.tarikh_penuh -eq $Tarikh }

    if (-not $f) {
        Write-Warning "Tarikh $Tarikh tiada dalam data (2027-01-01 hingga 2027-12-31)."
        return
    }
    "{0}, {1}  |  {2}" -f $f.masihi.nama_hari, $f.masihi.tarikh_penuh, $f.hijriah.tarikh_penuh
    [pscustomobject]@{
        Imsak   = $f.waktu.imsak
        Subuh   = $f.waktu.subuh
        Syuruq  = $f.waktu.syuruq
        Isyraq  = $s.waktu_sunat.isyraq
        Dhuha   = $s.waktu_sunat.dhuha
        Zohor   = $f.waktu.zohor
        Asar    = $f.waktu.asar
        Maghrib = $f.waktu.maghrib
        Isya    = $f.waktu.isya
        SepertigaMalam = $s.waktu_sunat.sepertiga_malam_terakhir
    } | Format-List
}

Get-WaktuSolat                      # hari ini (kosong sebelum 2027)
Get-WaktuSolat -Tarikh 2027-01-01   # tarikh tertentu
```

> `"Singapore Standard Time"` ialah nama zon masa Windows untuk UTC+8 (sama dengan Malaysia). Ia memastikan hasil betul walaupun zon masa komputer ditetapkan lain.

### 3.4 Fungsi "solat seterusnya" dan baki masa

```powershell
function Get-SolatSeterusnya {
    param(
        [datetime]$Sekarang = [TimeZoneInfo]::ConvertTimeFromUtc(
            [DateTime]::UtcNow, [TimeZoneInfo]::FindSystemTimeZoneById("Singapore Standard Time"))
    )
    $fardhu = Get-Content .\2027\1_solat_fardhu.json -Raw -Encoding utf8 | ConvertFrom-Json
    $semua = foreach ($h in $fardhu.hari) {
        foreach ($nama in "subuh","zohor","asar","maghrib","isya") {
            [pscustomobject]@{
                Solat = $nama
                Masa  = [datetime]::ParseExact(
                    "$($h.masihi.tarikh_penuh) $($h.waktu.$nama)", "yyyy-MM-dd HH:mm", $null)
            }
        }
    }
    $n = $semua | Where-Object { $_.Masa -gt $Sekarang } | Select-Object -First 1
    if (-not $n) { Write-Warning "Tiada waktu seterusnya dalam data."; return }
    [pscustomobject]@{
        Solat = $n.Solat
        Masa  = $n.Masa.ToString("yyyy-MM-dd HH:mm")
        Baki  = ($n.Masa - $Sekarang).ToString("d\.hh\:mm\:ss")   # hari.jam:minit:saat
    }
}

Get-SolatSeterusnya -Sekarang "2027-03-10 14:00"   # ujian: patut keluar asar 16:37
Get-SolatSeterusnya                                # masa nyata
```

### 3.5 Jadual satu bulan

```powershell
$bulan = 3   # Mac
$fardhu.hari | Where-Object { $_.masihi.bulan_ke -eq $bulan } |
    Select-Object @{n="Tarikh";e={$_.masihi.tarikh_penuh}},
                  @{n="Hari";e={$_.masihi.nama_hari}},
                  @{n="Hijri";e={$_.hijriah.tarikh_penuh}},
                  @{n="Subuh";e={$_.waktu.subuh}},
                  @{n="Zohor";e={$_.waktu.zohor}},
                  @{n="Asar";e={$_.waktu.asar}},
                  @{n="Maghrib";e={$_.waktu.maghrib}},
                  @{n="Isya";e={$_.waktu.isya}} |
    Format-Table -AutoSize
```

### 3.6 Cari tarikh Hijriah

```powershell
# 1 Ramadhan
$fardhu.hari | Where-Object { $_.hijriah.bulan -eq "Ramadhan" -and $_.hijriah.hari -eq 1 } |
    Select-Object -ExpandProperty masihi | Select-Object tarikh_penuh, nama_hari

# Semua hari dalam Zulhijjah 1448H
$fardhu.hari | Where-Object { $_.hijriah.bulan -eq "Zulhijjah" -and $_.hijriah.tahun -eq 1448 } |
    ForEach-Object { "{0}  {1}" -f $_.masihi.tarikh_penuh, $_.hijriah.tarikh_penuh }
```

Nama bulan Hijriah yang digunakan: Muharram, Safar, Rabi'ul Awwal, Rabi'ul Akhir, Jumadal Ula, Jumadal Akhirah, Rajab, Sya'ban, Ramadhan, Syawal, Zulqa'dah, Zulhijjah.

### 3.7 Eksport ke CSV (untuk Excel)

```powershell
$fardhu.hari | ForEach-Object {
    [pscustomobject]@{
        Tarikh = $_.masihi.tarikh_penuh; Hari = $_.masihi.nama_hari; Hijri = $_.hijriah.tarikh_penuh
        Imsak = $_.waktu.imsak; Subuh = $_.waktu.subuh; Syuruq = $_.waktu.syuruq
        Zohor = $_.waktu.zohor; Asar = $_.waktu.asar; Maghrib = $_.waktu.maghrib; Isya = $_.waktu.isya
    }
} | Export-Csv .\waktu_solat_2027.csv -NoTypeInformation -Encoding utf8BOM
```

(`utf8BOM` supaya Excel membaca huruf dengan betul.)

### 3.8 Kemaskini papan notis gerhana (fail 4)

```powershell
$g = [ordered]@{
    status = "aktif"
    kemaskini_terakhir = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")
    makluman = [ordered]@{
        jenis = "Gerhana Matahari (Kusuf)"
        tarikh = "2027-08-12"
        waktu_mula = "14:30"
        waktu_tamat = "16:15"
        kawasan_terlibat = @("Selangor")
        nota = "Solat Sunat Gerhana boleh didirikan secara berjemaah di masjid."
    }
}
$g | ConvertTo-Json -Depth 5 | Set-Content .\urgent\4_solat_gerhana_urgent.json -Encoding utf8
```

Selepas gerhana tamat, **kembalikan** ke keadaan asal:

```powershell
'{ "status": "tiada", "kemaskini_terakhir": null, "makluman": null }' |
    Set-Content .\urgent\4_solat_gerhana_urgent.json -Encoding utf8
```

### 3.9 Kemaskini papan notis jenazah (fail 5)

```powershell
$j = Get-Content .\urgent\5_solat_jenazah_urgent.json -Raw -Encoding utf8 | ConvertFrom-Json
$j.status = "aktif"
$j.kemaskini_terakhir = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")
$j.senarai_jenazah = @($j.senarai_jenazah) + [pscustomobject]@{
    nama = "Allahyarham (nama)"
    tarikh_kematian = "2027-01-01"
    waktu_solat_jenazah = "Selepas Solat Zohor"
    lokasi = "Masjid (nama masjid)"
    nota = "Sila hadir untuk tunaikan fardhu kifayah."
}
$j | ConvertTo-Json -Depth 5 | Set-Content .\urgent\5_solat_jenazah_urgent.json -Encoding utf8
```

Selepas solat selesai, **kosongkan** supaya maklumat tidak kekal terpapar:

```powershell
'{ "status": "tiada", "kemaskini_terakhir": null, "senarai_jenazah": [] }' |
    Set-Content .\urgent\5_solat_jenazah_urgent.json -Encoding utf8
```

> Fail 5 mengandungi nama si mati. Dapatkan kebenaran waris/masjid sebelum disiarkan secara terbuka di internet, dan padam entri sebaik sahaja selesai.

---

## 4. Jana Semula Fail daripada PDF

Perlu jika PDF takwim dikemas kini atau tahun baru. PDF asal sudah ada dalam `sumber\`.

```powershell
cd "C:\Users\rafee\Downloads\waktu-solat-kuala-langat"

# Sekali sahaja: pasang pustaka
py -m pip install pdfplumber pandas

# Jana semula fail tahunan (1, 2, 3) + fail bulanan ke folder 2027\
py .\skrip\jana_waktu_solat.py ".\sumber\KUALA-LANGAT-JADUAL-WAKTU-SOLAT-2027.pdf" -o .\2027 --bulanan
```

- Skrip menyemak 365 hari, hari dalam seminggu, kesinambungan tarikh Hijriah, dan susunan waktu. Amaran (jika ada) dicetak di skrin.
- Template fail 4 dan 5 hanya dicipta dalam `urgent\` jika belum wujud. **Fail yang sedia ada tidak ditimpa**, jadi kemaskini gerhana/jenazah anda selamat.
- Untuk tahun lain: letak PDF baharu dalam `sumber\`, ubah pemalar di bahagian atas skrip (`TAHUN`, `TAHUN_HIJRI_MULA`, `TAHUN_HIJRI_LABEL`, `LOKASI`, dan waktu solat Hari Raya), kemudian jalankan dengan `-o .\2028 --bulanan`.

---

## 5. Hidangkan sebagai API (Uji di Komputer Sendiri)

Fail JSON tidak boleh dibaca terus oleh laman web melalui `file://`. Hidangkan dari akar projek melalui pelayan HTTP:

```powershell
cd "C:\Users\rafee\Downloads\waktu-solat-kuala-langat"
py -m http.server 8000
```

Dalam tetingkap PowerShell lain:

```powershell
Invoke-RestMethod http://localhost:8000/2027/3_solat_sunat_khas.json | ConvertTo-Json -Depth 6
$d = Invoke-RestMethod http://localhost:8000/2027/1_solat_fardhu.json
$d.hari[0].waktu
Invoke-RestMethod http://localhost:8000/urgent/4_solat_gerhana_urgent.json
```

Atau buka `http://localhost:8000/2027/1_solat_fardhu.json` dalam pelayar. Tekan `Ctrl+C` untuk berhenti.

---

## 6. Letak di Internet (GitHub Pages, Percuma)

Struktur folder sudah siap untuk dimuat naik. Tiada apa perlu disusun semula.

### 6.1 Muat naik

Buat repositori kosong di GitHub (cth. `waktu-solat-kuala-langat`), kemudian:

```powershell
cd "C:\Users\rafee\Downloads\waktu-solat-kuala-langat"
git init
git add .
git commit -m "Waktu solat Kuala Langat 2027"
git branch -M main
git remote add origin https://github.com/USERNAME/waktu-solat-kuala-langat.git
git push -u origin main
```

Dalam GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.

Pilihan: PDF dalam `sumber\` bersaiz ~25 MB. Kalau mahu repositori ringan, jangan muat naik folder itu dengan menambah baris `sumber/` dalam fail `.gitignore` sebelum `git add .`:

```powershell
"sumber/" | Set-Content .gitignore -Encoding utf8
```

### 6.2 URL API anda

```
https://USERNAME.github.io/waktu-solat-kuala-langat/2027/1_solat_fardhu.json
https://USERNAME.github.io/waktu-solat-kuala-langat/2027/2_solat_sunat_waktu_tetap.json
https://USERNAME.github.io/waktu-solat-kuala-langat/2027/3_solat_sunat_khas.json
https://USERNAME.github.io/waktu-solat-kuala-langat/2027/bulanan/2027_03_fardhu.json
https://USERNAME.github.io/waktu-solat-kuala-langat/urgent/4_solat_gerhana_urgent.json
https://USERNAME.github.io/waktu-solat-kuala-langat/urgent/5_solat_jenazah_urgent.json
```

### 6.3 Kemaskini fail urgent

Selepas mengubah fail 4 atau 5 (bahagian 3.8 / 3.9):

```powershell
git add urgent/
git commit -m "Kemaskini notis"
git push
```

GitHub Pages mungkin ambil beberapa minit untuk menunjukkan versi baharu.

---

## 7. Contoh Penggunaan dalam Aplikasi Web (JavaScript)

Jam masa nyata datang daripada peranti pengguna. JSON hanya menyimpan jadual. Aplikasi membandingkan keduanya.

```js
const BASE = "https://USERNAME.github.io/waktu-solat-kuala-langat";

// Tarikh hari ini di Malaysia (YYYY-MM-DD), tidak bergantung pada zon masa peranti
function tarikhMalaysia(d = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kuala_Lumpur" }).format(d);
}

async function waktuHariIni() {
  const tarikh = tarikhMalaysia();               // contoh "2027-03-10"
  const tahun = tarikh.slice(0, 4);
  const bulan = tarikh.slice(5, 7);
  const res = await fetch(`${BASE}/${tahun}/bulanan/${tahun}_${bulan}_fardhu.json`);
  const data = await res.json();
  return data.hari.find(h => h.masihi.tarikh_penuh === tarikh);
}

// Solat seterusnya (Malaysia tiada waktu jimat siang, jadi +08:00 tetap)
function solatSeterusnya(hari, sekarang = new Date()) {
  for (const nama of ["subuh", "zohor", "asar", "maghrib", "isya"]) {
    const masa = new Date(`${hari.masihi.tarikh_penuh}T${hari.waktu[nama]}:00+08:00`);
    if (masa > sekarang) return { nama, masa, bakiMs: masa - sekarang };
  }
  return null; // semua solat hari ini sudah lepas, ambil Subuh esok
}

// Papan notis: sentiasa ambil versi terkini, jangan guna cache
async function semakNotis() {
  const [gerhana, jenazah] = await Promise.all([
    fetch(`${BASE}/urgent/4_solat_gerhana_urgent.json`, { cache: "no-store" }).then(r => r.json()),
    fetch(`${BASE}/urgent/5_solat_jenazah_urgent.json`, { cache: "no-store" }).then(r => r.json()),
  ]);
  if (gerhana.status === "aktif") console.log("Gerhana:", gerhana.makluman);
  if (jenazah.status === "aktif") console.log("Jenazah:", jenazah.senarai_jenazah);
}
```

### Cadangan cache

- **Fail dalam `2027/` (1, 2, 3 dan bulanan):** simpan dalam peranti (service worker / localStorage) sepanjang tahun supaya aplikasi berfungsi tanpa internet.
- **Fail dalam `urgent/` (4 dan 5):** ambil setiap kali aplikasi dibuka dengan `cache: "no-store"`.

---

## 8. Perkara yang Perlu Diingat

1. **Julat data:** hanya 2027. Tarikh di luar julat mengembalikan kosong. Sediakan mesej "data tidak tersedia" dalam aplikasi.
2. **Zon masa:** sentiasa guna `Asia/Kuala_Lumpur` (UTC+8) dalam JavaScript, atau `Singapore Standard Time` dalam PowerShell/Windows.
3. **Selepas tengah malam:** waktu `sepertiga_malam_terakhir` (cth. 02:54) tergolong dalam entri hari sebelumnya. Jika jam belum sampai Subuh, ambil entri semalam.
4. **Tarikh Hijriah:** ambil terus daripada JSON. Jangan kira daripada jam. Tarikh 1 Ramadhan, 1 Syawal dan 10 Zulhijjah **tertakluk kepada pengisytiharan Penyimpan Mohor Besar Raja-Raja** dan boleh berubah (jika berubah, kemaskini PDF dan jana semula).
5. **Formula sepertiga malam** mengikut tetapan projek ini (Isya hingga Subuh esok, 2/3). Kaedah lain (dari Maghrib) memberi waktu yang lebih awal.
6. **Waktu solat Hari Raya** (08:30 / 08:00) ialah tetapan anda, bukan daripada PDF.
7. **Pengekodan:** fail ialah UTF-8. Jika aksara pelik (cth. `Sya'ban`) kelihatan rosak di terminal, jalankan `[Console]::OutputEncoding = [Text.Encoding]::UTF8`.
8. **Sandaran:** simpan salinan fail 1 hingga 3 yang asal. Fail 4 dan 5 sahaja yang anda ubah secara berkala.
