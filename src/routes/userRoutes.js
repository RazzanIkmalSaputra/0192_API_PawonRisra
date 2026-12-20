const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  createAdminUser,
  updateUserStatus,
  deleteUser,
} = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Seluruh endpoint manajemen pengguna khusus Admin
router.get('/', verifyToken, isAdmin, getAllUsers);
router.post('/', verifyToken, isAdmin, createAdminUser);
router.put('/:id', verifyToken, isAdmin, updateUserStatus);
router.delete('/:id', verifyToken, isAdmin, deleteUser);

module.exports = router;