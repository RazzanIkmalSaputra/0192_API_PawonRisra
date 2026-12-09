const jwt = require('jsonwebtoken');

// 1. Cek apakah pengguna membawa Access Token JWT yang valid
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({
      message: 'Akses ditolak. Token autentikasi tidak ditemukan.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded; // Berisi { id, email, role }
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa.',
    });
  }
};

// 2. Cek apakah pengguna berperan sebagai Admin
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'Admin') {
    return res.status(403).json({
      message: 'Akses ditolak. Fitur ini hanya untuk Admin.',
    });
  }
  next();
};

// 3. Cek apakah pengguna berperan sebagai Customer
const isCustomer = (req, res, next) => {
  if (!req.user || req.user.role !== 'Customer') {
    return res.status(403).json({
      message: 'Akses ditolak. Fitur ini hanya untuk Customer.',
    });
  }
  next();
};

module.exports = { verifyToken, isAdmin, isCustomer };