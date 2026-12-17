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
- Data toko disimpan di Supabase: tabel Postgres untuk kategori, produk, dan pengaturan, serta Supabase Storage untuk gambar unggahan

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
   | `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase. |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service role key Supabase. Hanya untuk server, jangan pakai awalan `NEXT_PUBLIC`. |
   | `SUPABASE_STORAGE_BUCKET` | Opsional. Nama bucket gambar, default `kraistore`. |
   | `AI_API_KEY` | Opsional. API key OpenRouter untuk Customer Helper. |
  | `AI_API_KEYS` | Opsional. Beberapa API key dipisah koma. Bila satu key kena limit, server mencoba key berikutnya. |
   | `AI_BASE_URL` | Opsional. Default `https://openrouter.ai/api/v1`. |
   | `AI_MODEL` | Opsional. Default `openai/gpt-4o-mini`. |

3. Siapkan database Supabase:

   - Buat project di [supabase.com](https://supabase.com).
   - Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu **Run**. File ini membuat tabel, mengaktifkan RLS, dan membuat bucket publik `kraistore`.
   - Buka **Project Settings > API** dan salin **Project URL** serta **service_role key** ke environment.

4. Pasang dependency dari lockfile:

   ```bash
   npm ci
   ```

5. Jalankan mode pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000`.

6. Untuk build produksi:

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

Semua perubahan dari admin panel disimpan ke Supabase dan terlihat oleh semua pengunjung:

- `categories`, `products`, `store_settings`, `store_meta` — tabel Postgres. RLS aktif, jadi tabel hanya dapat diakses lewat route API server dengan service role key.
- Bucket storage `kraistore` — gambar unggahan admin. Bucket bersifat publik agar gambar tampil di web.
- `GET /api/store` — data toko untuk frontend.
- `PUT /api/admin/store` — menyimpan data toko. Wajib login admin.
- `POST /api/admin/upload` — mengunggah gambar. Wajib login admin.

Saat pertama dibuka, data contoh bawaan ditampilkan sampai admin menyimpan perubahan pertama. Data lama di `localStorage` browser admin dipindahkan otomatis ke database sekali saat admin membuka halaman admin setelah update ini.

## Redeem Code

Pembeli dapat mengklaim hasil pembelian lewat halaman publik `/redeem`:

- Admin membuat kode redeem di `/admin/redeem` (kode custom atau acak), memilih produk, mengisi link unduhan, dan mengatur batas klaim.
- Pembeli memasukkan kode dan User ID. Bila berhasil, sistem membuat ID pembelian (`PUR-000001`), nomor resi (`RCP-000001`), dan menampilkan produk beserta link unduhan.
- Admin melihat riwayat pembelian valid, jumlah pembelian per User ID, dan produk yang dibeli.
- Data disimpan di tabel `redeem_codes` dan `redeem_claims`. Klaim diproses lewat fungsi database `claim_redeem_code` agar batas klaim aman dari klaim bersamaan.

Jika database sudah pernah dibuat sebelumnya, jalankan ulang seluruh isi `supabase/schema.sql` di Supabase SQL Editor untuk menambahkan tabel dan fungsi redeem.

## Customer Helper (AI)

Widget chat mengambang tampil di semua halaman publik (tidak tampil di `/admin`). AI menjawab berdasarkan data toko terbaru dari Supabase: daftar produk aktif, kategori, harga, cara pesan lewat WhatsApp, dan cara redeem.

- Endpoint: `POST /api/chat` dengan body `{ messages, page }`. Batas 20 pesan per 5 menit per IP.
- Penyedia default: OpenRouter (OpenAI-compatible). Isi `AI_API_KEY` di environment server. Untuk beberapa key, isi `AI_API_KEYS=key1,key2,key3`. Server mencoba key berikutnya bila key sekarang kena limit (429), ditolak (401/402/403), atau error sementara (5xx). Opsional: `AI_BASE_URL` dan `AI_MODEL` untuk memakai OpenAI, Groq, atau penyedia lain yang kompatibel.
- Riwayat chat disimpan di browser pembeli (`localStorage`), bukan di server.
- Bila `AI_API_KEY` kosong, widget menampilkan pesan bahwa Customer Helper belum aktif.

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
