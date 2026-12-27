## 4. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **Pawon Risra** (`0192_API_PawonRisra`) yang direkonstruksi secara riil berdasarkan riwayat *git commit*:

### 📅 Minggu 1 (9 Desember 2026)
* **Inisialisasi & Setup Lingkungan** ( `4ad9680`, `253988d` ): Inisialisasi struktur proyek backend dan dependensi Node.js/Express serta penambahan konfigurasi koneksi database PostgreSQL (`pawon_risra`).
* **Basis Data & Model ERD** ( `ffa8468`, `44c4d8a`, `202cd33`, `82faa7d`, `eab1cf6`, `9d6caa9`, `8827a80`, `47b104b` ): Pembuatan tujuh model tabel basis data (`users`, `products`, `categories` dengan kolom atribut dinamis, `product_attributes`, `orders`, `order_items`, `stock_movements`) beserta relasi antar tabel sesuai ERD.
* **Server Utama & Sinkronisasi Basis Data** ( `e6feae3` ): Pembuatan titik masuk Express (`src/index.js`) dan sinkronisasi otomatis tujuh tabel ERD ke PostgreSQL.

### 📅 Minggu 2 (10 Desember 2026)
* **Sistem Autentikasi, RBAC & Akun Bawaan** ( `8c13f74`, `c9511db`, `a97b045`, `e8fa4bc`, `dfe97fa`, `ee3b7b3` ): Implementasi middleware validasi token JWT dan peran pengguna (`authMiddleware.js`), controller autentikasi (registrasi, login, refresh token), rute `/api/auth`, *seeder* otomatis akun bawaan Admin & Customer, serta refaktor impor dan inisialisasi server.
* **Manajemen Kategori Camilan (CRUDS 1)** ( `cbe3036`, `483d389`, `efe20f1`, `731a36c` ): Implementasi controller CRUD kategori camilan dengan validasi relasi produk, penambahan rute `/api/categories` yang dilindungi autentikasi Admin, serta pendaftaran endpoint kategori ke server utama.

### 📅 Minggu 3 (20 Desember 2026)
* **Manajemen Produk & Upload Foto (CRUDS 2)** ( `4a9342e`, `9e13067`, `d26a025`, `40c2070`, `672a640` ): Konfigurasi Multer untuk *upload* foto produk (`multipart/form-data`), pendaftaran rute `/api/products` ke server utama, serta penyesuaian modul produk dengan spesifikasi SRS.
* **Manajemen Pesanan & Verifikasi Pembayaran (CRUDS 3)** ( `7c56012` ): Implementasi modul API `/api/orders` beserta sinkronisasi stok sesuai SRS.
* **Manajemen Stok & Riwayat Mutasi (CRUDS 4)** ( `29ace0c` ): Implementasi CRUD `/api/stock-movements` khusus Admin untuk pencatatan mutasi `MASUK`/`KELUAR` dan penyesuaian stok otomatis sesuai SRS.
* **Manajemen Akun Pengguna & Perbaikan (CRUDS 5)** ( `bd8a4c4`, `57a3a81` ): Implementasi CRUD `/api/users` khusus Admin beserta validasi status `Aktif`/`Nonaktif`, serta penghapusan kolom `createdAt`/`updatedAt` pada `GET /api/users` agar sesuai Kamus Data SRS.
* **Dokumentasi & Progress Mingguan** ( `0495774`, `d817390` ): Penambahan ringkasan progres mingguan serta pelengkapan dokumentasi REST API dan *weekly progress* pada `README.md` sesuai SRS.

### 📅 Minggu 4 (28 Desember 2026)
* **Penyelarasan Akhir & Kepatuhan SRS** ( `ca00cb8`, `f952659`, `8480b1b` ): Penambahan fitur pencarian pada `GET /api/categories` dan pembaruan persyaratan *request*, penghapusan format `webp` pada filter *upload* gambar agar hanya menerima JPG/JPEG/PNG, serta penambahan middleware `isCustomer` pada rute pesanan untuk kontrol akses.