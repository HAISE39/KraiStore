# KraiStore

Toko digital gaming premium dengan katalog berbasis kategori, halaman detail bergaleri, pemesanan WhatsApp otomatis, dan admin panel terpisah.

## Fitur Utama

- **Frontend publik**: beranda, katalog dengan pencarian/filter/urutan, kategori, tentang, dan detail produk dengan galeri horizontal.
- **Product ID unik**: setiap produk mendapat ID otomatis berformat `KRS-0001`, `KRS-0002`, dan seterusnya. ID dibuat saat produk pertama kali disimpan, tidak berubah saat diedit, dan tidak dipakai ulang setelah produk dihapus.
- **Pemesanan WhatsApp**: tombol **Pesan Sekarang** ada di kartu katalog, halaman detail produk, dan pratinjau produk di admin. Tombol membuka `https://wa.me/6285861941092?text=...` dengan pesan yang sudah diisi ID item, nama item, kategori, dan harga terbaru.
- **Admin panel** di `/admin` (tidak ditautkan dari halaman publik): login, dashboard, kelola kategori, kelola produk, galeri preview, dan pengaturan toko.
- **Desain**: Dark Purple Gaming Marketplace, responsif untuk ponsel, tablet, dan desktop.

## Teknologi

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 3, Lucide Icons
- Autentikasi admin di server: password diperiksa di route API, sesi memakai cookie HttpOnly bertanda tangan HMAC-SHA256
- Data prototipe disimpan di `localStorage` browser (`kraistore:store:v1`)

## Instalasi

1. Pastikan Node.js 20 atau lebih baru dan npm tersedia.
2. Salin environment contoh, lalu isi nilainya:

   ```bash
   cp .env.example .env.local
   ```

   | Variabel | Keterangan |
   | --- | --- |
   | `ADMIN_PASSWORD` | Password admin untuk mode prototipe. |
   | `ADMIN_PASSWORD_HASH` | Opsional, format `scrypt:<salt>:<hash>`. Dipakai lebih dulu daripada `ADMIN_PASSWORD`. |
   | `ADMIN_SESSION_SECRET` | Secret acak minimal 16 karakter untuk menandatangani cookie sesi. |

3. Pasang dependency dari lockfile:

   ```bash
   npm ci
   ```

4. Jalankan mode pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000`.

5. Untuk build produksi:

   ```bash
   npm run build
   npm start
   ```

## Konfigurasi Admin

- Login: `/admin/login`
- Panel: `/admin`
- Logout: tombol **Logout** di sidebar admin (endpoint `POST /api/admin/logout`).

Password tidak disimpan di kode frontend. Semua pemeriksaan dilakukan di server melalui `.env.local` atau environment deployment. Untuk deployment, atur `ADMIN_PASSWORD` (atau `ADMIN_PASSWORD_HASH`) dan `ADMIN_SESSION_SECRET` di pengaturan environment hosting. Jangan pernah mengunggah `.env.local`.

## WhatsApp

Nomor tujuan dan format pesan ada di `src/lib/whatsapp.ts`. Pesan dibuat dinamis dari data produk terbaru setiap kali tombol **Pesan Sekarang** dipakai, lalu diubah dengan `encodeURIComponent()`.

## Product ID

Logika ID ada di `src/lib/product-id.ts`. Nomor urut berikutnya disimpan bersama data toko, sehingga ID produk yang sudah dihapus tidak pernah digunakan lagi. Data lama yang belum memiliki ID akan dimigrasikan otomatis saat dibuka.

## Penyimpanan Data

Tahap ini adalah prototipe: perubahan kategori, produk, gambar, dan pengaturan toko disimpan di `localStorage` browser. Data tidak tersimpan permanen di server dan hanya berlaku di browser yang sama. Untuk produksi, perlu database dan penyimpanan gambar (object storage).

## Struktur Proyek

- `src/app/` — route halaman publik, admin, dan API autentikasi
- `src/components/site/` — komponen frontend
- `src/components/admin/` — komponen admin panel
- `src/lib/` — tipe data, store, autentikasi, format, ID produk, WhatsApp
- `public/images/` — gambar hero, produk, dan galeri
- `scripts/make-images.mjs` — generator aset gambar

## Pemeriksaan

```bash
npm run typecheck
npm run build
```
