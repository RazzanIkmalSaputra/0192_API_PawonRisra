const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const {
  HTTP_STATUS,
  USER_ROLES,
  USER_STATUSES,
  AUTH_CONFIG,
  EMAIL_PATTERN,
  isNonEmptyString,
} = require('../config/constants');

const generateTokens = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const access_token = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: AUTH_CONFIG.ACCESS_TOKEN_EXPIRES_IN,
  });

  const refresh_token = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: AUTH_CONFIG.REFRESH_TOKEN_EXPIRES_IN,
  });

  return { access_token, refresh_token };
};

// 1. POST /api/auth/register (REQ-AUTH-02)
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || typeof password !== 'string' || !password.length) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Nama, email, dan kata sandi wajib diisi.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Format email tidak valid.',
      });
    }

    if (password.length < AUTH_CONFIG.MIN_PASSWORD_LENGTH) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: `Kata sandi minimal ${AUTH_CONFIG.MIN_PASSWORD_LENGTH} karakter.`,
      });
    }

    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Email sudah terdaftar. Silakan gunakan email lain.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, AUTH_CONFIG.BCRYPT_SALT_ROUNDS);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: USER_ROLES.CUSTOMER,
      status: USER_STATUSES.ACTIVE,
    });

    return res.status(HTTP_STATUS.CREATED).json({
      message: 'Registrasi akun Customer berhasil.',
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
      },
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Terjadi kesalahan pada server saat registrasi.',
      error: error.message,
    });
  }
};

// 2. POST /api/auth/login (REQ-AUTH-03)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isNonEmptyString(email) || typeof password !== 'string' || !password.length) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        message: 'Email atau kata sandi salah.',
      });
    }

    if (user.status === USER_STATUSES.INACTIVE) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        message: 'Akun Anda sedang dinonaktifkan. Hubungi Admin Pawon Risra.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        message: 'Email atau kata sandi salah.',
      });
    }

    const { access_token, refresh_token } = generateTokens(user);

    return res.status(HTTP_STATUS.OK).json({
      message: 'Login berhasil.',
      access_token,
      refresh_token,
      role: user.role,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Terjadi kesalahan pada server saat login.',
      error: error.message,
    });
  }
};

// 3. POST /api/auth/refresh (REQ-AUTH-04)
const refreshToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!isNonEmptyString(refresh_token)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Refresh token wajib disertakan.',
      });
    }

    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user || user.status === USER_STATUSES.INACTIVE) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        message: 'Sesi tidak valid atau akun dinonaktifkan.',
      });
    }

    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: AUTH_CONFIG.ACCESS_TOKEN_EXPIRES_IN }
    );

    return res.status(HTTP_STATUS.OK).json({
      message: 'Access token berhasil diperbarui.',
      access_token: newAccessToken,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      message: 'Refresh token tidak valid atau kedaluwarsa. Silakan login ulang.',
    });
  }
};

module.exports = { register, login, refreshToken };