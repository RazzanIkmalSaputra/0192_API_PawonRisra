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
- **Manajemen Produk & Upload Foto** ( `hash_produk` ): Implementasi CRUD `/api/products` lengkap dengan *upload* foto produk (`multipart/form-data`) via Multer serta relasi atribut dinamis (`attribute_key`, `attribute_value`).
- **Manajemen Pesanan & Verifikasi Pembayaran** ( `hash_orders` ): Implementasi 7 endpoint `/api/orders` (termasuk unggah bukti pembayaran, pembatalan pesanan, dan transaksi Sequelize untuk pengurangan/pengembalian stok otomatis).
- **Manajemen Stok & Riwayat Mutasi** ( `hash_stok` ): Implementasi CRUD `/api/stock-movements` khusus Admin untuk pencatatan mutasi `MASUK`/`KELUAR` dan penyesuaian stok produk.
- **Manajemen Akun Pengguna & Perbaikan** ( `hash_users`, `hash_fix` ): Implementasi CRUD `/api/users` khusus Admin beserta validasi status `Aktif`/`Nonaktif`, serta penghapusan kolom `createdAt`/`updatedAt` agar sesuai Kamus Data SRS.
- **Pengujian & Dokumentasi** ( `hash_readme` ): Pengujian seluruh endpoint melalui Postman dan penyusunan dokumentasi `README.md`.