const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const ProductAttribute = require('./ProductAttribute');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const StockMovement = require('./StockMovement');

// 1. categories (1) -> products (0..*)
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// 2. products (1) -> product_attributes (0..*)
Product.hasMany(ProductAttribute, {
  foreignKey: 'product_id',
  as: 'attributes',
  onDelete: 'CASCADE',
});
ProductAttribute.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// 3. products (1) -> stock_movements (0..*)
Product.hasMany(StockMovement, { foreignKey: 'product_id', as: 'stock_movements' });
StockMovement.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// 4. users (1) -> orders (0..*)
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// 5. orders (1) -> order_items (0..*)
Order.hasMany(OrderItem, {
  foreignKey: 'order_id',
  as: 'items',
  onDelete: 'CASCADE',
});
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// 6. products (1) -> order_items (0..*)
Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'order_items' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  ProductAttribute,
  Order,
  OrderItem,
  StockMovement,
};