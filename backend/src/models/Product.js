const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  productName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  sku: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
  },
  brand: {
    type: DataTypes.STRING,
  },
  description: {
    type: DataTypes.TEXT,
  },
  retailPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  wholesalePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  color: {
    type: DataTypes.STRING,
  },
  size: {
    type: DataTypes.STRING,
  },
  image: {
    type: DataTypes.STRING,
  },
  status: {
    type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'),
    defaultValue: 'ACTIVE',
  },
}, {
  timestamps: true,
});

module.exports = Product;
