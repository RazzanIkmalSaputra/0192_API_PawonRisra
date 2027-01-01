const { Op } = require('sequelize');
const { sequelize, StockMovement, Product, Category } = require('../models');
const {
  HTTP_STATUS,
  STOCK_MOVEMENT_TYPES,
  NUMERIC_LIMITS,
  isNonEmptyString,
  parsePositiveInt,
  parseNonNegativeInt,
} = require('../config/constants');

const VALID_MOVEMENT_TYPES = new Set([STOCK_MOVEMENT_TYPES.IN, STOCK_MOVEMENT_TYPES.OUT]);

// 1. GET /api/stock-movements — Khusus Admin (?search=<produk/catatan>)
const getAllStockMovements = async (req, res) => {
  try {
    const { search } = req.query;
    const productWhere = {};
    const movementWhere = {};

    if (isNonEmptyString(search)) {
      const term = `%${search.trim()}%`;
      productWhere.name = { [Op.iLike]: term };
      movementWhere[Op.or] = [
        { notes: { [Op.iLike]: term } },
        { '$product.name$': { [Op.iLike]: term } },
      ];
    }

    const products = await Product.findAll({
      where: productWhere,
      attributes: ['id', 'name', 'stock', 'min_stock', 'image_url'],
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
      order: [['id', 'ASC']],
    });

    const movements = await StockMovement.findAll({
      where: movementWhere,
      include: [
        { model: Product, as: 'product', attributes: ['id', 'name', 'stock', 'min_stock'] },
      ],
      order: [['id', 'DESC']],
    });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Daftar stok produk dan riwayat mutasi berhasil diambil.',
      data: {
        products,
        movements,
      },
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal mengambil data stok dan mutasi.',
      error: error.message,
    });
  }
};

// 2. POST /api/stock-movements — Khusus Admin
const createStockMovement = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { product_id, type, quantity, notes, extra_attributes } = req.body;

    const parsedProductId = parsePositiveInt(product_id);
    if (!parsedProductId) {
      await t.rollback();
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'ID produk tidak valid.',
      });
    }

    if (!isNonEmptyString(type) || !VALID_MOVEMENT_TYPES.has(type)) {
      await t.rollback();
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: `Jenis mutasi tidak valid. Gunakan ${STOCK_MOVEMENT_TYPES.IN} atau ${STOCK_MOVEMENT_TYPES.OUT}.`,
      });
    }

    const qty = parsePositiveInt(quantity);
    if (!qty) {
      await t.rollback();
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        message: 'Jumlah mutasi harus berupa bilangan bulat lebih dari 0.',
      });
    }

    const product = await Product.findByPk(parsedProductId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Produk tidak ditemukan.' });
    }

    let newStock = product.stock;
    if (type === STOCK_MOVEMENT_TYPES.IN) {
      newStock += qty;
    } else {
      if (qty > product.stock) {
        await t.rollback();
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          message: `Stok ${STOCK_MOVEMENT_TYPES.OUT} melebihi stok tersedia (${product.stock}).`,
        });
      }
      newStock -= qty;
    }

    const movement = await StockMovement.create(
      {
        product_id: product.id,
        type,
        quantity: qty,
        notes: isNonEmptyString(notes) ? notes.trim() : null,
        extra_attributes: extra_attributes || null,
      },
      { transaction: t }
    );

    await product.update({ stock: newStock }, { transaction: t });
    await t.commit();

    return res.status(HTTP_STATUS.CREATED).json({
      message: 'Mutasi stok berhasil dicatat dan stok produk diperbarui.',
      data: {
        movement,
        current_stock: newStock,
      },
    });
  } catch (error) {
    await t.rollback();
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal mencatat mutasi stok.',
      error: error.message,
    });
  }
};

// 3. PUT /api/stock-movements/:id — Khusus Admin ({ notes, min_stock })
const updateStockMovement = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      await t.rollback();
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'ID riwayat mutasi tidak valid.' });
    }

    const { notes, min_stock } = req.body;

    const movement = await StockMovement.findByPk(parsedId, { transaction: t });
    if (!movement) {
      await t.rollback();
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Riwayat mutasi tidak ditemukan.' });
    }

    if (notes !== undefined) {
      const normalizedNotes = isNonEmptyString(notes) ? notes.trim() : null;
      await movement.update({ notes: normalizedNotes }, { transaction: t });
    }

    if (min_stock !== undefined) {
      const parsedMinStock = parseNonNegativeInt(min_stock);
      if (parsedMinStock === null) {
        await t.rollback();
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          message: 'Batas minimum stok harus berupa bilangan bulat minimal 0.',
        });
      }
      const product = await Product.findByPk(movement.product_id, { transaction: t });
      if (product) {
        await product.update({ min_stock: parsedMinStock }, { transaction: t });
      }
    }

    await t.commit();

    const updated = await StockMovement.findByPk(parsedId, {
      include: [
        { model: Product, as: 'product', attributes: ['id', 'name', 'stock', 'min_stock'] },
      ],
    });

    return res.status(HTTP_STATUS.OK).json({
      message: 'Catatan mutasi / batas minimum stok berhasil diperbarui.',
      data: updated,
    });
  } catch (error) {
    await t.rollback();
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal memperbarui catatan mutasi stok.',
      error: error.message,
    });
  }
};

// 4. DELETE /api/stock-movements/:id — Khusus Admin (hapus & sesuaikan selisih stok)
const deleteStockMovement = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const parsedId = parsePositiveInt(req.params.id);
    if (!parsedId) {
      await t.rollback();
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'ID riwayat mutasi tidak valid.' });
    }

    const movement = await StockMovement.findByPk(parsedId, { transaction: t });
    if (!movement) {
      await t.rollback();
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Riwayat mutasi tidak ditemukan.' });
    }

    const product = await Product.findByPk(movement.product_id, { transaction: t });
    if (product) {
      const adjustedStock =
        movement.type === STOCK_MOVEMENT_TYPES.IN
          ? product.stock - movement.quantity
          : product.stock + movement.quantity;

      if (adjustedStock < NUMERIC_LIMITS.MIN_NON_NEGATIVE_INT) {
        await t.rollback();
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          message: 'Riwayat tidak dapat dihapus karena akan membuat stok menjadi negatif.',
        });
      }

      await product.update({ stock: adjustedStock }, { transaction: t });
    }

    await movement.destroy({ transaction: t });
    await t.commit();

    return res.status(HTTP_STATUS.OK).json({
      message: 'Riwayat mutasi berhasil dihapus dan stok produk disesuaikan.',
    });
  } catch (error) {
    await t.rollback();
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: 'Gagal menghapus riwayat mutasi stok.',
      error: error.message,
    });
  }
};

module.exports = {
  getAllStockMovements,
  createStockMovement,
  updateStockMovement,
  deleteStockMovement,
};