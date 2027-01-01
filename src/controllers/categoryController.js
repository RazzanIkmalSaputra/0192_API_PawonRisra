const { Op } = require('sequelize');
const { Category, Product } = require('../models');
const {
  HTTP_STATUS,
  NUMERIC_LIMITS,
  isNonEmptyString,
  parsePositiveInt,
} = require('../config/constants');

// 1. GET /api/categories (REQ-CAT-01 & REQ-CAT-02)
const getAllCategories = async (req, res) => {
  try {
    const { search } = req.query;
    const whereClause = {};

    if (isNonEmptyString(search)) {
      whereClause.name = { [Op.iLike]: `%${search.trim()}%` };
    }

    const categories = await Category.findAll({
      where: whereClause,
      order: [['id', 'ASC']],
    });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Daftar kategori berhasil diambil.',
      data: categories,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal mengambil daftar kategori.',
      error: error.message,
    });
  }
};

// 2. POST /api/categories (REQ-CAT-03 - Khusus Admin)
const createCategory = async (req, res) => {
  try {
    const { name, description, extra_attributes } = req.body;

    if (!isNonEmptyString(name)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Nama kategori wajib diisi.',
      });
    }

    const newCategory = await Category.create({
      name: name.trim(),
      description: isNonEmptyString(description) ? description.trim() : null,
      extra_attributes: extra_attributes !== undefined ? extra_attributes : [],
    });

    return res.status(HTTP_STATUS.CREATED).json({
      message: 'Kategori baru berhasil ditambahkan.',
      data: newCategory,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal menambahkan kategori baru.',
      error: error.message,
    });
  }
};

// 3. PUT /api/categories/:id (REQ-CAT-04 - Khusus Admin)
const updateCategory = async (req, res) => {
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'ID kategori tidak valid.',
      });
    }

    const { name, description, extra_attributes } = req.body;

    const category = await Category.findByPk(parsedId);
    if (!category) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        message: 'Kategori tidak ditemukan.',
      });
    }

    if (name !== undefined && !isNonEmptyString(name)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Nama kategori tidak boleh kosong.',
      });
    }

    await category.update({
      name: name !== undefined ? name.trim() : category.name,
      description: description !== undefined ? description : category.description,
      extra_attributes:
        extra_attributes !== undefined ? extra_attributes : category.extra_attributes,
    });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Data kategori berhasil diperbarui.',
      data: category,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal memperbarui data kategori.',
      error: error.message,
    });
  }
};

// 4. DELETE /api/categories/:id (REQ-CAT-05 - Khusus Admin)
const deleteCategory = async (req, res) => {
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'ID kategori tidak valid.',
      });
    }

    const category = await Category.findByPk(parsedId);
    if (!category) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        message: 'Kategori tidak ditemukan.',
      });
    }

    const relatedProductsCount = await Product.count({
      where: { category_id: parsedId },
    });

    if (relatedProductsCount > NUMERIC_LIMITS.MIN_NON_NEGATIVE_INT) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: `Kategori tidak dapat dihapus karena masih digunakan oleh ${relatedProductsCount} produk.`,
      });
    }

    await category.destroy();

    return res.status(HTTP_STATUS.OK).json({
      message: 'Kategori berhasil dihapus.',
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal menghapus kategori.',
      error: error.message,
    });
  }
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};