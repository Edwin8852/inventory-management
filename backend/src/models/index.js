const sequelize = require('../config/database');
const User = require('./User');
const Product = require('./Product');
const Supplier = require('./Supplier');
const Customer = require('./Customer');
const Warehouse = require('./Warehouse');
const Stock = require('./Stock');
const StockMovement = require('./StockMovement');
const PurchaseOrder = require('./PurchaseOrder');
const PurchaseOrderItem = require('./PurchaseOrderItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Invoice = require('./Invoice');
const InvoiceItem = require('./InvoiceItem');
const Payment = require('./Payment');
const Return = require('./Return');
const Setting = require('./Setting');
const Category = require('./Category');
const Brand = require('./Brand');
// Define Relationships

// User hasOne Supplier / Supplier belongsTo User
User.hasOne(Supplier, { foreignKey: 'userId', as: 'supplier' });
Supplier.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User hasOne Customer / Customer belongsTo User
User.hasOne(Customer, { foreignKey: 'userId', as: 'customer' });
Customer.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Product and Warehouse many-to-many through Stock
Product.hasMany(Stock, { foreignKey: 'productId' });
Stock.belongsTo(Product, { foreignKey: 'productId' });

Warehouse.hasMany(Stock, { foreignKey: 'warehouseId' });
Stock.belongsTo(Warehouse, { foreignKey: 'warehouseId' });

// Stock Movements
Product.hasMany(StockMovement, { foreignKey: 'productId' });
StockMovement.belongsTo(Product, { foreignKey: 'productId' });

Warehouse.hasMany(StockMovement, { foreignKey: 'warehouseId' });
StockMovement.belongsTo(Warehouse, { foreignKey: 'warehouseId' });

// Purchase Orders
Supplier.hasMany(PurchaseOrder, { foreignKey: 'supplierId' });
PurchaseOrder.belongsTo(Supplier, { foreignKey: 'supplierId' });

Warehouse.hasMany(PurchaseOrder, { foreignKey: 'warehouseId' });
PurchaseOrder.belongsTo(Warehouse, { foreignKey: 'warehouseId' });

PurchaseOrder.hasMany(PurchaseOrderItem, { foreignKey: 'poId', as: 'items' });
PurchaseOrderItem.belongsTo(PurchaseOrder, { foreignKey: 'poId' });

Product.hasMany(PurchaseOrderItem, { foreignKey: 'productId' });
PurchaseOrderItem.belongsTo(Product, { foreignKey: 'productId' });

// Customer Orders
Customer.hasMany(Order, { foreignKey: 'customerId' });
Order.belongsTo(Customer, { foreignKey: 'customerId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

// Invoices
Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId', as: 'items' });
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId' });

Product.hasMany(InvoiceItem, { foreignKey: 'productId' });
InvoiceItem.belongsTo(Product, { foreignKey: 'productId' });

// Payments
Invoice.hasMany(Payment, { foreignKey: 'invoiceId', as: 'payments' });
Payment.belongsTo(Invoice, { foreignKey: 'invoiceId' });

// Returns
Invoice.hasMany(Return, { foreignKey: 'invoiceId' });
Return.belongsTo(Invoice, { foreignKey: 'invoiceId' });

Product.hasMany(Return, { foreignKey: 'productId' });
Return.belongsTo(Product, { foreignKey: 'productId' });

// Sync database function
const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    
    // Set force: false to avoid dropping tables in production.
    // alter: true updates tables to match models
    await sequelize.sync({ force: false, alter: true });
    console.log('All models were synchronized successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  User,
  Product,
  Supplier,
  Customer,
  Warehouse,
  Stock,
  StockMovement,
  PurchaseOrder,
  PurchaseOrderItem,
  Order,
  OrderItem,
  Invoice,
  InvoiceItem,
  Payment,
  Return,
  Setting,
  Category,
  Brand
};
