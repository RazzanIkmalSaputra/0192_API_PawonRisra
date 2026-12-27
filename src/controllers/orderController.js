// 4. POST /api/orders/:id/payment-proof — Khusus Customer
const uploadPaymentProof = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!order) {
      if (req.file) removeFile(req.file.filename);
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (order.status !== 'Menunggu Konfirmasi') {
      if (req.file) removeFile(req.file.filename);
      return res.status(400).json({
        message: 'Bukti pembayaran hanya dapat diunggah saat pesanan berstatus Menunggu Konfirmasi.',
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'File bukti pembayaran wajib diunggah.' });
    }

    if (order.payment_proof_url) {
      removeFile(order.payment_proof_url);
    }

    const payment_proof_url = `/uploads/${req.file.filename}`;
    await order.update({ payment_proof_url });

    return res.status(200).json({
      message: 'Bukti pembayaran berhasil diunggah.',
      data: order,
    });
  } catch (error) {
    if (req.file) removeFile(req.file.filename);
    return res.status(500).json({
      message: 'Gagal mengunggah bukti pembayaran.',
      error: error.message,
    });
  }
};