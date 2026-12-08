# TILIK 27: panduan ejen (opencode)

Sistem cerapan PdP SMK Jugra. HTML/CSS/JS tulen, tanpa build step, data dalam IndexedDB. Uji di http://localhost:8080 melalui run.bat.

## Peraturan wajib
1. Tiada hardcode. Nama, menu, kitaran, medan data, instrumen dan rubrik mesti datang daripada `config/`. Warna, saiz dan jarak daripada `css/tokens.css`.
2. Setiap halaman ialah satu fail di `pages/`, didaftar dalam `config/app.json`.
3. Komponen didaftar dalam `REG` di `core/components.js`, digunakan dengan `<div data-c="nama">`.
4. Satu perubahan pada satu masa. Jangan ubah `core/store.js` kecuali diminta.
5. Sasaran skrin 412px, sentuh minimum 48px, fokus kelihatan, kontras WCAG AA.
6. Jangan padam atau ubah data pengguna. Instrumen lama kekal; buat fail versi baharu.

## Resipi
- Halaman baharu: cipta `pages/x.html`, tambah `{id,file,label}` dalam `config/app.json`.
- Entiti baharu: tambah dalam `config/entities.json` (medan: key,label,type,required,options `[...]`|`ref:entiti.medan`|`cfg:laluan`). Store dicipta automatik. Guna `<div data-c="crud" data-entity="x">`.
- Instrumen baharu: salin `config/instruments/pdp-sample-v1.json`, tukar `id`, ganti item dan rubrik, daftar dalam `index.json`.
- Komponen baharu: tambah fungsi `async nama(el, ctx)` dalam `REG`. ctx = {cfg, ent, store, j}.
- Templat laporan: ubah `<template data-tpl>` dalam `pages/laporan.html`. Placeholder `{{medan}}` dan `{{app.name}}`.

## Selepas setiap perubahan
Muat semula penyemak imbas, buka konsol, pastikan tiada ralat. Semak setiap halaman dalam menu. Laporkan fail yang diubah.

## Belum siap (kerja seterusnya, ikut urutan)
Instrumen rasmi, eksport Word/PDF, PWA (manifest + service worker), analisis panitia, peranan pengguna, chatbot.
