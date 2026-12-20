# Catatan Belanja

Aplikasi web untuk mencatat belanja, membandingkan harga per toko, dan memantau pengeluaran bulanan. Tanpa server dan tanpa database: data tersimpan di browser (localStorage).

[![Download untuk Android](https://img.shields.io/badge/Download-Android-08704a?style=for-the-badge&logo=android&logoColor=white)](https://iqram31.github.io/notes-shopping-list/)
[![Download untuk iPhone](https://img.shields.io/badge/Download-iPhone-08704a?style=for-the-badge&logo=apple&logoColor=white)](https://iqram31.github.io/notes-shopping-list/)

**Buka aplikasinya:** https://iqram31.github.io/notes-shopping-list/

## Fitur

- Catatan belanja per toko, termasuk rencana belanja yang bisa dicentang sambil jalan
- Perbandingan harga per satuan (per kg, L, pcs), jadi beda ukuran kemasan tetap adil
- Ringkasan pengeluaran per bulan, per toko, dan per barang
- Mode terang dan gelap, dengan enam pilihan warna pastel
- Ekspor data ke file JSON dan muat kembali
- Bisa dipasang di HP dan dipakai offline

## Cara pakai

1. Tekan **Catat belanja**, isi toko, tanggal, dan barangnya. Contoh: 2 botol minyak 1 liter ditulis jumlah 2, isi 1, satuan L.
2. Catat barang yang sama di toko lain, lalu buka tab **Harga** untuk melihat mana yang termurah.
3. Pantau pengeluaran di tab **Ringkasan**.
4. Ekspor data secara rutin dari tab **Data**.

Mau coba dulu? Tekan **Coba data contoh** di halaman awal. Panduan lengkap ada di [aplikasinya](https://iqram31.github.io/notes-shopping-list/#/panduan).

## Pasang di HP

- **Android:** buka di Chrome, masuk tab **Data**, tekan badge **Download untuk Android**.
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

Dibuat dengan React, TypeScript, dan Vite. Setiap push ke `main` dites, di-build, lalu dipublikasikan ke GitHub Pages oleh GitHub Actions.
