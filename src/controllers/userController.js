const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Order } = require('../models');
const {
  HTTP_STATUS,
  USER_ROLES,
  USER_STATUSES,
  AUTH_CONFIG,
  EMAIL_PATTERN,
  isNonEmptyString,
  parsePositiveInt,
} = require('../config/constants');

const VALID_USER_STATUSES = new Set([USER_STATUSES.ACTIVE, USER_STATUSES.INACTIVE]);

// 1. GET /api/users — Khusus Admin (?search=<nama/email>)
const getAllUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const whereClause = {};

    if (isNonEmptyString(search)) {
      const term = `%${search.trim()}%`;
      whereClause[Op.or] = [
        { name: { [Op.iLike]: term } },
        { email: { [Op.iLike]: term } },
      ];
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'role', 'status'],
      order: [['id', 'ASC']],
    });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Daftar pengguna berhasil diambil.',
      data: users,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal mengambil daftar pengguna.',
      error: error.message,
    });
  }
};

// 2. POST /api/users — Khusus Admin (otomatis role: 'Admin')
const createAdminUser = async (req, res) => {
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
        message: 'Email sudah terdaftar.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, AUTH_CONFIG.BCRYPT_SALT_ROUNDS);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: USER_ROLES.ADMIN,
      status: USER_STATUSES.ACTIVE,
    });

    return res.status(HTTP_STATUS.CREATED).json({
      message: 'Akun Admin baru berhasil ditambahkan.',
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
      message: 'Gagal menambahkan akun Admin.',
      error: error.message,
    });
  }
};

// 3. PUT /api/users/:id — Khusus Admin ({ status: 'Aktif' | 'Nonaktif' })
const updateUserStatus = async (req, res) => {
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'ID pengguna tidak valid.',
      });
    }

    const { status } = req.body;

    if (!isNonEmptyString(status) || !VALID_USER_STATUSES.has(status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: `Status tidak valid. Pilih ${USER_STATUSES.ACTIVE} atau ${USER_STATUSES.INACTIVE}.`,
      });
    }

    if (parsedId === Number(req.user.id)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Tidak dapat mengubah status akun yang sedang login.',
      });
    }

    const user = await User.findByPk(parsedId);
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        message: 'Pengguna tidak ditemukan.',
      });
    }

    await user.update({ status });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Status keaktifan akun berhasil diperbarui.',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal memperbarui status pengguna.',
      error: error.message,
    });
  }
};

// 4. DELETE /api/users/:id — Khusus Admin (ditolak jika sedang login / punya riwayat orders)
const deleteUser = async (req, res) => {
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'ID pengguna tidak valid.',
      });
    }

    if (parsedId === Number(req.user.id)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Tidak dapat menghapus akun yang sedang login.',
      });
    }

    const user = await User.findByPk(parsedId);
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        message: 'Pengguna tidak ditemukan.',
      });
    }

    const hasOrder = await Order.findOne({ where: { user_id: user.id } });
    if (hasOrder) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Pengguna tidak dapat dihapus karena sudah memiliki riwayat transaksi pesanan.',
      });
    }

    await user.destroy();

    return res.status(HTTP_STATUS.OK).json({
      message: 'Akun pengguna berhasil dihapus.',
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal menghapus akun pengguna.',
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  createAdminUser,
  updateUserStatus,
  deleteUser,
};