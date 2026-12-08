# 04 — Seni Bina Sasaran

**TILIK 27 v1.0**

---

## 1. Prinsip seni bina

1. **Satu peranti untuk v1.0** — peranti sekolah ialah sumber kebenaran; tiada pemindahan data antara peranti.
2. **Setempat sepenuhnya** — tiada awan, tiada API luar, tiada telemetri.
3. **Lapisan data berasingan** — komponen tidak bercakap terus dengan IndexedDB.
4. **Fungsi tulen diasingkan** — skor, band, validasi, CSV boleh diuji dengan Node.
5. **Config-first** — tiada teks/entiti/medan ditanam dalam komponen.
6. **Cetak-first** — setiap laporan direka untuk A4 sebelum skrin.
7. **Boleh balik** — setiap fasa ada tag Git dan pelan rollback.
8. **Kecil** — fail < 250 baris; satu komponen, satu tanggungjawab.

---

## 2. Keputusan topologi

**Satu peranti sekolah untuk v1.0.** Tiada pemindahan data antara peranti, tiada pelayan, tiada peranti lapangan.

```text
+---------------------- PERANTI SEKOLAH -----------------------+
| Chrome/Edge + TILIK 27 + IndexedDB                           |
|                          |                                   |
|                          v                                   |
|              Sandaran JSON (folder setempat)                 |
+--------------------------------------------------------------+
```

| Aspek | Penilaian |
|---|---|
| Kos | Paling rendah |
| Kerumitan | Rendah |
| Privasi | Terbaik — data tidak bergerak |
| Berbilang pengguna | Tidak serentak; satu operator pada satu masa |
| Risiko | Peranti rosak → sandaran setempat tidak melindungi kegagalan cakera |
| Sesuai | Pengetua seorang / urus setia |

**Bukan skop v1.0:** pelayan LAN, penyegerakan dan pemindahan data antara peranti. Jika keperluan ini timbul, ia memerlukan fasa dan kelulusan berasingan.

**Had sandaran setempat:** melindungi daripada padam/rosak data, bukan kegagalan peranti. Pemulihan selepas kegagalan peranti ialah prosedur kecemasan ICT, bukan aliran harian.

---

## 3. Seni bina v1.0

```text
+----------------------------- PERANTI SEKOLAH -----------------------------+
|                                                                            |
|  Chrome / Edge                                                             |
|  +----------------------------------------------------------------------+  |
|  | index.html                                                           |  |
|  |   |                                                                  |  |
|  |   +--> core/app.js                                                   |  |
|  |   |      |  router hash, config, nav, error boundary                |  |
|  |   |      |                                                           |  |
|  |   |      +--> core/components.js  (UI: crud, scorer, report, ...)   |  |
|  |   |      +--> core/reports.js     (bina laporan)                    |  |
|  |   |      +--> core/validate.js    (semakan)                          |  |
|  |   |      +--> core/audit.js       (jejak)                            |  |
|  |   |      +--> core/backup.js      (sandaran/pulih)                   |  |
|  |   |      +--> core/repo.js        (API data)                         |  |
|  |   |      |         |                                                 |  |
|  |   |      |         +--> core/store.js ---> IndexedDB                 |  |
|  |   |      |                                                           |  |
|  |   |      +--> config/app.json | entities.json | instruments/*.json   |  |
|  |   |                                                                  |  |
|  |   +--> pages/*.html                                                   |  |
|  |   +--> css/tokens.css | base.css | print.css                         |  |
|  |                                                                      |  |
|  | manifest.webmanifest + sw.js (offline, cache versi)                   |  |
|  +----------------------------------------------------------------------+  |
|                                                                            |
+------------------------------------+---------------------------------------+
                                     |
                    +----------------+----------------+
                    |                                 |
                    v                                 v
          Cetakan A4 / PDF                  Sandaran JSON (folder setempat)
```

---

## 4. Peta modul

| Modul | Tanggungjawab | Tidak boleh |
|---|---|---|
| `app.js` | Bootstrap, router, nav, config | Mengandungi logik skor |
| `repo.js` | Baca/tulis entiti, audit automatik | Menyentuh DOM |
| `store.js` | IndexedDB, versi, migrasi | Mengetahui UI |
| `components.js` | Daftar komponen UI | Mengira skor sendiri |
| `scoring.js` | Jumlah, peratus, band, validasi skor | Menyentuh DOM |
| `validate.js` | Medan, rujukan, tarikh, pendua | Menulis data |
| `audit.js` | Tambah entri, baca, hash chain | Mengubah entri lama |
| `backup.js` | Envelope, eksport, validasi, pulih | Memadam tanpa backup |
| `reports.js` | Bina HTML laporan, cetak | Menulis IndexedDB |
| `ui.js` | Toast, dialog, format tarikh, badge | Logik perniagaan |

---

## 5. Struktur fail sasaran

```text
tilik27/
├── index.html
├── manifest.webmanifest
├── sw.js
├── run.bat
├── stop.bat
├── tools/
│   └── server.ps1
├── AGENTS.md
├── PELAN.txt
├── config/
│   ├── app.json
│   ├── entities.json
│   ├── reports.json
│   └── instruments/
│       ├── index.json
│       └── pdp-rasmi-v1.json
├── core/
│   ├── app.js
│   ├── components.js
│   ├── repo.js
│   ├── store.js
│   ├── scoring.js
│   ├── validate.js
│   ├── audit.js
│   ├── backup.js
│   ├── reports.js
│   └── ui.js
├── pages/
│   ├── dashboard.html
│   ├── data.html
│   ├── jadual.html
│   ├── cerapan.html
│   ├── laporan.html
│   ├── tetapan.html
│   └── bantuan.html
├── css/
│   ├── tokens.css
│   ├── base.css
│   └── print.css
├── tests/
│   ├── logic.test.mjs
│   └── fixtures/
└── docs/
    ├── 00-...md
    └── ...
```

---

## 6. Lapisan data (`repo.js`)

Tujuan: komponen tidak tahu sama ada data datang dari IndexedDB atau pelayan masa depan.

```js
// Contoh antara muka, bukan kod akhir
export const repo = {
  list(entity, { includeArchived = false } = {}),
  get(entity, id),
  save(entity, record, { actor, note }),
  archive(entity, id, { actor, reason }),
  audit: {
    list(filter),
    append(entry)
  }
};
```

Peraturan:

- Setiap `save`/`archive` menulis audit dalam transaksi yang sama.
- `save` menolak rekod tidak sah.
- `archive` tidak memadam; menetapkan `active:false` + `archivedAt`.
- `list` menapis arkib secara lalai.

---

## 7. Tambahan konfigurasi

### 7.1 `app.json`

```json
{
  "app": { "name": "TILIK 27", "school": "SMK Jugra", "year": 2027 },
  "ui": {
    "save": "Simpan",
    "cancel": "Batal",
    "delete": "Arkib",
    "confirmArchive": "Arkib rekod ini? Rekod kekal dalam sejarah."
  },
  "workflow": {
    "entity": "cerapan",
    "statusField": "status",
    "statuses": ["dirancang", "draf", "dihantar", "disahkan", "arkib"],
    "submitRequiresComplete": true,
    "verifyRole": "pengetua"
  },
  "security": {
    "classification": "SULIT",
    "backupReminderDays": 7,
    "backupReminderChanges": 20
  },
  "reports": ["individu", "guru", "panitia", "eksekutif", "jadual", "kelengkapan"]
}
```

### 7.2 `entities.json`

- Tambah `id`, `active`, `createdAt`, `updatedAt` secara automatik.
- Tambah `archiveField: "active"`.
- Tambah `unique: ["nama"]`.
- Tambah `roles` untuk medan sensitif.

### 7.3 `reports.json`

Senarai laporan, templat, medan wajib, tajuk dan susunan.

---

## 8. Prestasi

| Senario | Sasaran | Strategi |
|---|---|---|
| 60 guru, 500 cerapan | < 1s | `getAll` + cache dalam memori |
| 100 guru, 1000 cerapan | < 2s | Tapis di memori; elak render semula penuh |
| Cetak 50 laporan | < 30s | Cetak satu demi satu; elak gambar besar |
| Sandaran | < 5s | JSON ringkas; tiada lampiran |

Jika data melebihi 2000 rekod, tambah indeks `guruId`, `kitaran`, `status` dan penomboran halaman.

---

## 9. Migrasi

```text
v1 (semasa)                    v2 (sasaran)
-----------                    ------------
cerapan.guru (nama)     --->   guruId + guruNama (snapshot)
cerapan.pencerap        --->   pencerapId + pencerapNama
status "selesai"        --->   "dihantar" (lama) / "disahkan" (baharu)
tiada audit             --->   store audit
tiada tetapan           --->   store tetapan
backup tanpa sampul     --->   envelope schema:2
```

Langkah migrasi:

1. Sandaran penuh v1.
2. Buka v2; `meta.schemaVersion` dinaikkan.
3. Isi `guruId` dengan padanan nama; jika tiada, biar null + tanda `legacy:true`.
4. Kekalkan `guruNama` asal sebagai snapshot.
5. Audit migrasi.
6. Uji 10 rekod lama.

---

## 10. Keputusan seni bina

| ID | Keputusan | Pilihan | Cadangan |
|---|---|---|---|
| A1 | Topologi | Satu peranti | **Dikunci** |
| A2 | Pangkalan data | IndexedDB | **Kekal** |
| A3 | Build step | Tiada | **Kekal** |
| A4 | Pustaka | Tiada | **Kekal** |
| A5 | Laporan | HTML + print | **Kekal** |
| A6 | PDF | Cetak pelayar | **Kekal** |
| A7 | Word | HTML `.doc` | F3, pilihan |
| A8 | PWA | Manifest + SW | Pilihan F5; bukan penghalang go-live |
| A9 | Auth | Tiada | **Ditangguh**; kawalan peranti |
| A10 | Pemindahan antara peranti | Tiada | **Tidak disokong v1.0** |
