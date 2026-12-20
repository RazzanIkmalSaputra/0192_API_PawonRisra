## 4. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **Pawon Risra** (`0192_API_PawonRisra`) yang direkonstruksi secara riil berdasarkan riwayat *git commit*:

### 📅 Minggu 1 (9 Desember 2026)
* **Inisialisasi & Setup Lingkungan** ( `4ad9680`, `253988d` ): Inisialisasi struktur proyek backend dan dependensi Node.js/Express serta penambahan konfigurasi koneksi database PostgreSQL (`pawon_risra`).
* **Basis Data & Model ERD** ( `ffa8468`, `44c4d8a`, `202cd33`, `82faa7d`, `eab1cf6`, `9d6caa9`, `8827a80`, `47b104b` ): Pembuatan tujuh model tabel basis data (`users`, `products`, `categories` dengan kolom atribut dinamis, `product_attributes`, `orders`, `order_items`, `stock_movements`) beserta relasi antar tabel sesuai ERD.
* **Server Utama & Sinkronisasi Basis Data** ( `e6feae3` ): Pembuatan titik masuk Express (`src/index.js`) dan sinkronisasi otomatis tujuh tabel ERD ke PostgreSQL.

### 📅 Minggu 2 (10 Desember 2026)
* **Sistem Autentikasi, RBAC & Akun Bawaan** ( `8c13f74`, `c9511db`, `a97b045`, `e8fa4bc`, `dfe97fa`, `ee3b7b3` ): Implementasi middleware validasi token JWT dan peran pengguna (`authMiddleware.js`), controller autentikasi (registrasi, login, refresh token), rute `/api/auth`, *seeder* otomatis akun bawaan Admin & Customer, serta refaktor impor dan inisialisasi server.
* **Manajemen Kategori Camilan (CRUDS 1)** ( `cbe3036`, `483d389`, `efe20f1`, `731a36c` ): Implementasi controller CRUD kategori camilan dengan validasi relasi produk, penambahan rute `/api/categories` yang dilindungi autentikasi Admin, serta pendaftaran endpoint kategori ke server utama.