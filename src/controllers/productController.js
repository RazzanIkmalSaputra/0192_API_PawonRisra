const fs = require('fs');
const path = require('path');
const { Product, Category, ProductAttribute } = require('../models');

// Helper untuk parsing JSON attributes saat dikirim lewat form-data
const parseAttributes = (rawAttributes) => {
  if (!rawAttributes) return [];
  if (Array.isArray(rawAttributes)) return rawAttributes;
  try {
    const parsed = JSON.parse(rawAttributes);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

// Helper untuk menghapus file foto lama di folder uploads
const removeImageFile = (imageUrl) => {
  if (!imageUrl) return;
  const filename = path.basename(imageUrl);
  const filePath = path.join(__dirname, '../../uploads', filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// 1. GET /api/products — Ambil semua produk (mendukung filter category_id & search)
const getAllProducts = async (req, res) => {
  try {
    const { category_id } = req.query;
    const whereClause = {};

    if (category_id) {
      whereClause.category_id = category_id;
    }

    const products = await Product.findAll({
      where: whereClause,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'extra_attributes'] },
        { model: ProductAttribute, as: 'attributes', attributes: ['id', 'attribute_name', 'attribute_value'] },
      ],
      order: [['id', 'DESC']],
    });

    return res.status(200).json({
      message: 'Daftar produk berhasil diambil.',
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Gagal mengambil daftar produk.',
      error: error.message,
    });
  }
};

// 2. GET /api/products/:id — Detail satu produk
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'extra_attributes'] },
        { model: ProductAttribute, as: 'attributes', attributes: ['id', 'attribute_name', 'attribute_value'] },
      ],
    });

    if (!product) {
      return res.status(404).json({
        message: 'Produk tidak ditemukan.',
      });
    }

    return res.status(200).json({
      message: 'Detail produk berhasil diambil.',
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Gagal mengambil detail produk.',
      error: error.message,
    });
  }
};

// 3. POST /api/products — Tambah produk baru + upload foto + atribut dinamis (Khusus Admin)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category_id, attributes } = req.body;

    if (!name || !price || !category_id) {
      if (req.file) removeImageFile(req.file.filename);
      return res.status(400).json({
        message: 'Nama produk, harga, dan kategori wajib diisi.',
      });
    }

    const category = await Category.findByPk(category_id);
    if (!category) {
      if (req.file) removeImageFile(req.file.filename);
      return res.status(404).json({
        message: 'Kategori tidak ditemukan.',
      });
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const newProduct = await Product.create({
      name: name.trim(),
      description: description || null,
      price: Number(price),
      stock: stock !== undefined ? Number(stock) : 0,
      category_id: Number(category_id),
      image_url,
    });

    // Simpan atribut dinamis jika ada
    const parsedAttrs = parseAttributes(attributes);
    if (parsedAttrs.length > 0) {
      const attrRows = parsedAttrs
        .filter((attr) => attr.attribute_name && attr.attribute_value !== undefined)
        .map((attr) => ({
          product_id: newProduct.id,
          attribute_name: attr.attribute_name,
          attribute_value: String(attr.attribute_value),
        }));

      if (attrRows.length > 0) {
        await ProductAttribute.bulkCreate(attrRows);
      }
    }

    const result = await Product.findByPk(newProduct.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'extra_attributes'] },
        { model: ProductAttribute, as: 'attributes', attributes: ['id', 'attribute_name', 'attribute_value'] },
      ],
    });

    return res.status(201).json({
      message: 'Produk baru berhasil ditambahkan.',
      data: result,
    });
  } catch (error) {
    if (req.file) removeImageFile(req.file.filename);
    return res.status(500).json({
      message: 'Gagal menambahkan produk baru.',
      error: error.message,
    });
  }
};

// 4. PUT /api/products/:id — Perbarui produk & atribut (Khusus Admin)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category_id, attributes } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      if (req.file) removeImageFile(req.file.filename);
      return res.status(404).json({
        message: 'Produk tidak ditemukan.',
      });
    }

    if (category_id !== undefined) {
      const category = await Category.findByPk(category_id);
      if (!category) {
        if (req.file) removeImageFile(req.file.filename);
        return res.status(404).json({
          message: 'Kategori tidak ditemukan.',
        });
      }
    }

    let image_url = product.image_url;
    if (req.file) {
      removeImageFile(product.image_url);
      image_url = `/uploads/${req.file.filename}`;
    }

    await product.update({
      name: name !== undefined ? name.trim() : product.name,
      description: description !== undefined ? description : product.description,
      price: price !== undefined ? Number(price) : product.price,
      stock: stock !== undefined ? Number(stock) : product.stock,
      category_id: category_id !== undefined ? Number(category_id) : product.category_id,
      image_url,
    });

    // Jika atribut dikirim ulang, perbarui atribut produk
    if (attributes !== undefined) {
      await ProductAttribute.destroy({ where: { product_id: product.id } });
      const parsedAttrs = parseAttributes(attributes);
      const attrRows = parsedAttrs
        .filter((attr) => attr.attribute_name && attr.attribute_value !== undefined)
        .map((attr) => ({
          product_id: product.id,
          attribute_name: attr.attribute_name,
          attribute_value: String(attr.attribute_value),
        }));

      if (attrRows.length > 0) {
        await ProductAttribute.bulkCreate(attrRows);
      }
    }

    const updated = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'extra_attributes'] },
        { model: ProductAttribute, as: 'attributes', attributes: ['id', 'attribute_name', 'attribute_value'] },
      ],
    });

    return res.status(200).json({
      message: 'Data produk berhasil diperbarui.',
      data: updated,
    });
  } catch (error) {
    if (req.file) removeImageFile(req.file.filename);
    return res.status(500).json({
      message: 'Gagal memperbarui data produk.',
      error: error.message,
    });
  }
};

// 5. DELETE /api/products/:id — Hapus produk beserta foto & atributnya (Khusus Admin)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        message: 'Produk tidak ditemukan.',
      });
    }

    removeImageFile(product.image_url);
    await ProductAttribute.destroy({ where: { product_id: product.id } });
    await product.destroy();

    return res.status(200).json({
      message: 'Produk berhasil dihapus.',
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Gagal menghapus produk.',
      error: error.message,
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};