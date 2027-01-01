const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { UPLOAD_CONFIG, NUMERIC_LIMITS } = require('../config/constants');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * NUMERIC_LIMITS.RANDOM_SUFFIX_BASE)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    const isPaymentUpload = req.originalUrl.includes(UPLOAD_CONFIG.PAYMENT_ROUTE_KEY);
    const prefix = isPaymentUpload
      ? UPLOAD_CONFIG.PAYMENT_FILE_PREFIX
      : UPLOAD_CONFIG.PRODUCT_FILE_PREFIX;
    cb(null, `${prefix}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar (JPEG, JPG, PNG) yang diizinkan.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: UPLOAD_CONFIG.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
});

module.exports = upload;