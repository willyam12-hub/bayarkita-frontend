# BayarKita — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

Aplikasi web frontend **client-side** (tanpa backend/database nyata) menggunakan **HTML5, Tailwind CSS (CDN), dan Vanilla JavaScript (ES6+)** dengan penyimpanan state di `localStorage`.

## Cara Menjalankan
1. Ekstrak folder `BayarKita` atau clone repository.
2. Buka `index.html` langsung di browser (atau jalankan Live Server di VS Code).

## Fitur Utama
- **Beranda / Dashboard**: Saldo simulasi, quick access layanan, promo banner, dan ID uji cepat.
- **Bayar Tagihan Rutin**: PLN, PDAM, Internet, dan Seminar/Event dengan validasi input, simulasi loading, dan 3 metode pembayaran (**Virtual Account**, **QRIS + timer 5 menit**, **Teller/Kasir**).
- **Biaya Kuliah / SPP**: Cek cicilan per semester via NIM (12 digit, multi-checkbox & total otomatis) serta pencarian Kode Tagihan spesifik.
- **Isi Pulsa & Paket Data**: Deteksi otomatis provider dari prefix `08xx`, pilihan pulsa & paket data.
- **Riwayat Transaksi & Struk**: Filter kategori, grafik pengeluaran (`Chart.js`), cetak (`window.print()`), dan ekspor PDF (`jsPDF`).

## Catatan Simulasi
Seluruh saldo, tagihan, dan transaksi bersifat simulasi lokal.
