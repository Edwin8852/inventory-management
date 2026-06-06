const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  invoiceNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  type: {
    type: DataTypes.ENUM('CUSTOMER', 'SUPPLIER'),
    allowNull: false,
  },
  referenceId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: 'Links to Order ID (Customer) or PO ID (Supplier)'
  },
  subTotal: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.0,
  },
  gstAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.0,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.0,
  },
}, { timestamps: true });

module.exports = Invoice;
