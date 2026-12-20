const express = require('express');
const router = express.Router();
const {
  getAllStockMovements,
  createStockMovement,
  updateStockMovement,
  deleteStockMovement,
} = require('../controllers/stockMovementController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Seluruh endpoint stok khusus Admin
router.get('/', verifyToken, isAdmin, getAllStockMovements);
router.post('/', verifyToken, isAdmin, createStockMovement);
router.put('/:id', verifyToken, isAdmin, updateStockMovement);
router.delete('/:id', verifyToken, isAdmin, deleteStockMovement);

module.exports = router;