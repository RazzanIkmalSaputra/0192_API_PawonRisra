const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware dasar
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Akses file statis untuk foto produk & bukti transfer
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Endpoint cek status server
app.get('/api', (req, res) => {
  res.status(200).json({
    message: 'REST API Pawon Risra berjalan normal',
    version: '0.1',
  });
});

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Jalankan server dan sinkronisasi 7 tabel ERD ke PostgreSQL
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke PostgreSQL (pawon_risra) berhasil.');

    // Membuat 7 tabel otomatis jika belum ada
    await sequelize.sync({ alter: true });
    console.log('Seluruh 7 tabel ERD berhasil disinkronkan.');

    app.listen(PORT, () => {
      console.log(`Server Pawon Risra berjalan di http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Gagal menghubungkan ke database:', error.message);
  }
};

startServer();