const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getMyOrders,
  createOrder,
  uploadPaymentProof,
  cancelOrder,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Customer
router.get('/my', verifyToken, getMyOrders);
router.post('/', verifyToken, createOrder);
router.post('/:id/payment-proof', verifyToken, upload.single('payment_proof'), uploadPaymentProof);
router.put('/:id/cancel', verifyToken, cancelOrder);

// Admin
router.get('/', verifyToken, isAdmin, getAllOrders);
router.put('/:id/status', verifyToken, isAdmin, updateOrderStatus);
router.delete('/:id', verifyToken, isAdmin, deleteOrder);

module.exports = router;