const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
});

const USER_ROLES = Object.freeze({
  ADMIN: 'Admin',
  CUSTOMER: 'Customer',
});

const USER_STATUSES = Object.freeze({
  ACTIVE: 'Aktif',
  INACTIVE: 'Nonaktif',
});

const STOCK_MOVEMENT_TYPES = Object.freeze({
  IN: 'MASUK',
  OUT: 'KELUAR',
});

const AUTH_CONFIG = Object.freeze({
  MIN_PASSWORD_LENGTH: Number(process.env.MIN_PASSWORD_LENGTH) || 6,
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  ACCESS_TOKEN_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '1h',
  REFRESH_TOKEN_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
});

const UPLOAD_CONFIG = Object.freeze({
  MAX_FILE_SIZE_MB: Number(process.env.MAX_UPLOAD_SIZE_MB) || 2,
  PAYMENT_ROUTE_KEY: process.env.PAYMENT_UPLOAD_ROUTE_KEY || 'payment-proof',
  PAYMENT_FILE_PREFIX: process.env.PAYMENT_FILE_PREFIX || 'payment',
  PRODUCT_FILE_PREFIX: process.env.PRODUCT_FILE_PREFIX || 'product',
});

const NUMERIC_LIMITS = Object.freeze({
  MIN_POSITIVE_INT: 1,
  MIN_NON_NEGATIVE_INT: 0,
  RANDOM_SUFFIX_BASE: 1e9,
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const parsePositiveInt = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= NUMERIC_LIMITS.MIN_POSITIVE_INT ? num : null;
};

const parseNonNegativeInt = (value) => {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const num = Number(value);
  return Number.isInteger(num) && num >= NUMERIC_LIMITS.MIN_NON_NEGATIVE_INT ? num : null;
};

module.exports = {
  HTTP_STATUS,
  USER_ROLES,
  USER_STATUSES,
  STOCK_MOVEMENT_TYPES,
  AUTH_CONFIG,
  UPLOAD_CONFIG,
  NUMERIC_LIMITS,
  EMAIL_PATTERN,
  isNonEmptyString,
  parsePositiveInt,
  parseNonNegativeInt,
};