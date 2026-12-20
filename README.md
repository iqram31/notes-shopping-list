# Catatan Belanja

Aplikasi web untuk mencatat belanja, membandingkan harga per toko, dan memantau pengeluaran bulanan. Tanpa server dan tanpa database: data tersimpan di browser (localStorage).

**Buka aplikasinya:** https://iqram31.github.io/notes-shopping-list/

## Fitur

- Catatan belanja per toko, termasuk rencana belanja yang bisa dicentang sambil jalan
- Perbandingan harga per satuan (per kg, L, pcs), jadi beda ukuran kemasan tetap adil
- Ringkasan pengeluaran per bulan, per toko, dan per barang
- Ekspor data ke file JSON dan muat kembali
- Bisa dipasang di HP dan dipakai offline

## Pasang di HP

- **Android:** buka di Chrome, masuk tab **Data**, tekan **Pasang aplikasi**.
- **iPhone:** buka di Safari, tekan **Bagikan**, lalu **Tambahkan ke Layar Utama**.

## Cadangan data

Tekan **Ekspor data** di tab **Data** untuk mengunduh file cadangan. Kalau data browser terhapus, buka lagi aplikasinya dan pilih **Muat file cadangan**. Jangan commit file cadangan ke repo ini karena reponya publik.

## Pengembangan

```bash
npm install
npm run dev        # server lokal
npm test           # tes logika data
npm run typecheck
npm run build      # hasil di dist/
```

Dibuat dengan React, TypeScript, dan Vite. Setiap push ke `main` dites, di-build, lalu dipublikasikan ke branch `gh-pages` oleh GitHub Actions.
