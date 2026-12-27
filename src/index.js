const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const { sequelize } = require('./models');
const seedDefaultUsers = require('./config/seedDefaultUsers');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const stockMovementRoutes = require('./routes/stockMovementRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stock-movements', stockMovementRoutes);
app.use('/api/users', userRoutes);

// Global error handler (tangani error Multer, format file, dan JSON tidak valid)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Ukuran file terlalu besar. Maksimal 2MB.',
      });
    }
    return res.status(400).json({
      message: `Gagal mengunggah file: ${err.message}`,
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Format JSON tidak valid.',
    });
  }

  if (err && err.message && err.message.includes('Hanya file gambar')) {
    return res.status(400).json({
      message: err.message,
    });
  }

  return res.status(500).json({
    message: 'Terjadi kesalahan pada server.',
    error: err ? err.message : 'Unknown error',
  });
});

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke PostgreSQL (pawon_risra) berhasil.');

    await sequelize.sync({ alter: true });
    console.log('Seluruh 7 tabel ERD berhasil disinkronkan.');

    await seedDefaultUsers();

    app.listen(PORT, () => {
      console.log(`Server Pawon Risra berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal menghubungkan ke database:', error.message);
  }
};

startServer();