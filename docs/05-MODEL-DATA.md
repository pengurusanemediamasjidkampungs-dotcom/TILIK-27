# 05 — Model Data

**TILIK 27 v2 (sasaran)**

---

## 1. Prinsip

1. **ID stabil** — rujukan guna ID, bukan nama.
2. **Snapshot sejarah** — simpan nama/panitia pada masa cerapan.
3. **Tiada padam** — `active:false` atau `arkib`.
4. **Audit wajib** — setiap mutasi direkod.
5. **Versi skema** — setiap backup membawa versi.
6. **Minimum** — hanya data yang diperlukan untuk pemantauan PdP.
7. **Tiada data murid** — nama murid tidak disimpan.

---

## 2. ERD

```text
+------------------+          +----------------------+          +------------------+
| guru             |          | cerapan              |          | pencerap         |
|------------------|          |----------------------|          |------------------|
| id (PK)          |<---------| guruId (FK)          |--------->| id (PK)          |
| nama             |          | guruNama (snapshot)  |          | nama             |
| panitia          |          | guruPanitia (snap)   |          | jawatan          |
| jawatan          |          | pencerapId (FK)      |          | peranan          |
| active           |          | pencerapNama (snap)  |          | active           |
| createdAt        |          | kitaran              |          | createdAt        |
| updatedAt        |          | tarikh, masa, tempat |          | updatedAt        |
+------------------+          | status               |          +------------------+
                              | instrumenId          |
                              | instrumenVersi       |
                              | skor{}               |
                              | itemCatatan{}        |
                              | peratus, band        |
                              | kekuatan             |
                              | penambahbaikan       |
                              | tindakan             |
                              | createdAt            |
                              | updatedAt            |
                              | submittedAt          |
                              | verifiedBy           |
                              | verifiedAt           |
                              | verificationNote     |
                              | locked               |
                              +----------------------+
                                         |
                                         v
                              +----------------------+
                              | audit                |
                              |----------------------|
                              | id, at, actor        |
                              | action, entity       |
                              | entityId             |
                              | before, after        |
                              | note, prevHash, hash |
                              +----------------------+

+------------------+          +----------------------+
| tetapan          |          | meta                 |
|------------------|          |----------------------|
| id = "utama"     |          | key                  |
| schoolName       |          | value                |
| schoolAddress    |          +----------------------+
| logoPath         |
| principalName    |
| academicYear     |
| cycles[]         |
| classification   |
| retentionYears   |
| backupReminder   |
| updatedAt        |
+------------------+
```

---

## 3. Entiti `guru`

| Medan | Jenis | Wajib | Lalai | Nota |
|---|---|---|---|---|
| `id` | string | ya | UUID | Kekal seumur hayat |
| `nama` | string | ya | — | Unik (tanpa bezakan huruf) |
| `panitia` | string | tidak | `""` | Untuk laporan panitia |
| `jawatan` | string | tidak | `""` | Guru biasa / kanan |
| `active` | boolean | ya | `true` | `false` = arkib |
| `createdAt` | ISO string | ya | sekarang | |
| `updatedAt` | ISO string | ya | sekarang | |
| `legacy` | boolean | tidak | `false` | Rekod migrasi |

Contoh:

```json
{
  "id": "guru-8f3a...",
  "nama": "Puan Noraini binti Ahmad",
  "panitia": "Bahasa Melayu",
  "jawatan": "Guru Kanan Bahasa",
  "active": true,
  "createdAt": "2026-12-09T08:00:00.000Z",
  "updatedAt": "2026-12-09T08:00:00.000Z"
}
```

---

## 4. Entiti `pencerap`

| Medan | Jenis | Wajib | Lalai | Nota |
|---|---|---|---|---|
| `id` | string | ya | UUID | |
| `nama` | string | ya | — | Unik |
| `jawatan` | string | tidak | `""` | |
| `peranan` | string | tidak | `"Pencerap"` | Pengetua / PK / Guru Kanan |
| `active` | boolean | ya | `true` | |
| `createdAt` | ISO string | ya | sekarang | |
| `updatedAt` | ISO string | ya | sekarang | |

---

## 5. Entiti `cerapan`

| Medan | Jenis | Wajib | Nota |
|---|---|---|---|
| `id` | string | ya | UUID |
| `guruId` | string | ya | Rujukan `guru.id` |
| `guruNama` | string | ya | Snapshot masa cerapan |
| `guruPanitia` | string | tidak | Snapshot |
| `pencerapId` | string | ya | Rujukan `pencerap.id` |
| `pencerapNama` | string | ya | Snapshot |
| `kitaran` | string | ya | Daripada `app.cycles` |
| `tarikh` | `YYYY-MM-DD` | ya | Tarikh cerapan |
| `masa` | `HH:MM` | tidak | Masa mula |
| `tempat` | string | tidak | Bilik/kelas |
| `mataPelajaran` | string | tidak | Untuk laporan |
| `kelas` | string | tidak | Tingkatan/kelas |
| `jenis` | string | tidak | Pemantauan / Coaching |
| `status` | enum | ya | `dirancang` → `draf` → `dihantar` → `disahkan` |
| `instrumenId` | string | ya | ID instrumen |
| `instrumenVersi` | string | ya | Versi fail |
| `skor` | object | ya | `{ "A1": 3, "B1": 4 }` |
| `itemCatatan` | object | tidak | `{ "A1": "bukti..." }` |
| `peratus` | number | ya | 0–100, dikira |
| `band` | string | ya | Daripada instrumen |
| `kekuatan` | string | tidak | Catatan kualitatif |
| `penambahbaikan` | string | tidak | |
| `tindakan` | string | tidak | Tindakan susulan |
| `catatan` | string | tidak | Catatan umum |
| `createdAt` | ISO string | ya | |
| `updatedAt` | ISO string | ya | |
| `submittedAt` | ISO string | tidak | |
| `verifiedBy` | string | tidak | Nama Pengetua |
| `verifiedAt` | ISO string | tidak | |
| `verificationNote` | string | tidak | |
| `locked` | boolean | ya | `true` selepas disahkan |
| `legacy` | boolean | tidak | Rekod migrasi |

Status:

```text
dirancang --> draf --> dihantar --> disahkan
    |          |          |            |
    +----------+----------+------------+--> arkib (sebab + audit)
```

Peraturan:

- `dihantar` hanya jika semua item diskor.
- `disahkan` hanya oleh peranan Pengetua.
- `disahkan` → `locked:true`; edit perlu buka kunci + sebab + audit.
- `arkib` tidak dipaparkan secara lalai; kekal untuk sejarah.

---

## 6. Entiti `audit`

| Medan | Jenis | Nota |
|---|---|---|
| `id` | string | UUID |
| `at` | ISO string | Masa peristiwa |
| `actor` | string | Nama pengguna semasa |
| `action` | string | `CREATE`, `UPDATE`, `ARCHIVE`, `SUBMIT`, `VERIFY`, `UNLOCK`, `RESTORE`, `EXPORT`, `SETTINGS` |
| `entity` | string | `guru`, `pencerap`, `cerapan`, `tetapan` |
| `entityId` | string | ID rekod |
| `before` | object/null | Keadaan sebelum |
| `after` | object/null | Keadaan selepas |
| `note` | string | Sebab |
| `prevHash` | string | Hash entri sebelumnya |
| `hash` | string | Hash entri ini |

Peraturan:

- Tambah sahaja; tiada `update`/`delete`.
- `hash` = SHA-256(`prevHash` + JSON kanonik entri).
- Rantaian hash menjadikan pemalsuan dikesan (bukan mustahil, tetapi jelas).
- Saiz: simpan ringkasan `before/after` (medan berubah sahaja), bukan seluruh rekod.

---

## 7. Entiti `tetapan`

| Medan | Jenis | Lalai |
|---|---|---|
| `id` | string | `"utama"` |
| `schoolName` | string | `"SMK Jugra"` |
| `schoolAddress` | string | `""` |
| `logoPath` | string | `"assets/logo.png"` |
| `principalName` | string | `""` |
| `academicYear` | number | `2027` |
| `cycles` | string[] | `["Cerapan 1","Cerapan 2"]` |
| `classification` | string | `"SULIT"` |
| `retentionYears` | number | `3` |
| `backupReminderDays` | number | `7` |
| `backupReminderChanges` | number | `20` |
| `updatedAt` | ISO string | sekarang |

---

## 8. Entiti `meta`

| Key | Nilai |
|---|---|
| `schemaVersion` | `2` |
| `lastBackupAt` | ISO string |
| `lastRestoreAt` | ISO string |
| `changeCount` | number |
| `appVersion` | string |

---

## 9. Validasi

| Peraturan | Entiti | Mesej |
|---|---|---|
| Nama wajib | guru, pencerap | “Nama diperlukan.” |
| Nama unik | guru, pencerap | “Nama ini sudah wujud.” |
| Panitia sah | guru | “Pilih panitia daripada senarai.” |
| Guru wujud | cerapan | “Guru tidak dijumpai.” |
| Pencerap wujud | cerapan | “Pencerap tidak dijumpai.” |
| Kitaran sah | cerapan | “Kitaran tidak sah.” |
| Tarikh sah | cerapan | “Tarikh tidak sah.” |
| Tarikh tidak masa depan | cerapan | “Tarikh cerapan tidak boleh masa hadapan.” |
| Semua item diskor | cerapan | “Sila skor semua item.” |
| Skor 0..max | cerapan | “Skor melebihi maksimum.” |
| Instrumen wujud | cerapan | “Instrumen tidak dijumpai.” |
| Band sepadan | cerapan | “Band tidak sepadan dengan peratus.” |
| Pengesah sah | cerapan | “Hanya Pengetua boleh mengesahkan.” |
| Backup schema | backup | “Versi backup tidak disokong.” |
| ID unik | semua | “ID berulang.” |

---

## 10. ID dan snapshot

- ID: `crypto.randomUUID()` dengan awalan (`guru-`, `pen-`, `cer-`, `aud-`).
- Nama guru/pencerap disalin ke rekod cerapan pada masa simpan.
- Jika guru tukar panitia, laporan lama kekal pada panitia asal.
- Jika guru arkib, cerapan lama kekal; cerapan baharu disekat.

---

## 11. Versi skema dan migrasi

```text
meta.schemaVersion
  1  -> struktur asal (tiada audit/tetapan)
  2  -> ID, snapshot, audit, tetapan, status baharu
```

Langkah:

1. Sandaran penuh.
2. Buka `store.js`; baca `schemaVersion`.
3. Jika `1`, jalankan migrasi dalam transaksi.
4. Tulis `meta.schemaVersion = 2`.
5. Audit `MIGRATE`.
6. Uji 10 rekod lama + 1 laporan.

Jika migrasi gagal:

- Transaksi dibatalkan.
- Data asal kekal.
- Pengguna dimaklumkan dengan rujukan sandaran.

---

## 12. Sampul sandaran

```json
{
  "app": "TILIK 27",
  "schema": 2,
  "appVersion": "1.0.0",
  "exportedAt": "2026-12-09T10:00:00.000Z",
  "counts": { "guru": 58, "pencerap": 5, "cerapan": 116, "audit": 420 },
  "data": {
    "guru": [],
    "pencerap": [],
    "cerapan": [],
    "tetapan": [],
    "audit": []
  }
}
```

Peraturan:

- `data` mesti mengandungi semua store.
- `schema` mesti disokong.
- Saiz maksimum 10 MB (kecuali logo data URL).
- Nama fail: `TILIK27_sandaran_YYYY-MM-DD_HHMM.json`.

---

## 13. Arkib dan penyimpanan

| Data | Tempoh | Tindakan |
|---|---|---|
| Cerapan disahkan | 3 tahun | Kekal; laporan boleh dicetak |
| Cerapan draf | 1 tahun | Arkib jika tiada aktiviti |
| Guru/pencerap arkib | 3 tahun | Kekal untuk sejarah |
| Audit | 3 tahun | Kekal; sebahagian sandaran |
| Backup | 12 bulan | Simpan bulanan; buang tahunan |

Pelupusan:

- Hanya dengan kelulusan Pengetua.
- Sandaran akhir dibuat.
- Audit `PURGE` direkod.
- Fail cetakan dikitar semula secara selamat.
