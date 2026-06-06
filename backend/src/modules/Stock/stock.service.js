const { sequelize, Stock, StockMovement, Product, Warehouse } = require('../../models');

const stockIn = async (movementData) => {
  const { productId, warehouseId, quantity, reference } = movementData;
  
  const transaction = await sequelize.transaction();
  
  try {
    // Check if Product and Warehouse exist
    const product = await Product.findByPk(productId, { transaction });
    if (!product) throw new Error('Product not found');
    
    const warehouse = await Warehouse.findByPk(warehouseId, { transaction });
    if (!warehouse) throw new Error('Warehouse not found');

    // Find or create Stock entry
    let stock = await Stock.findOne({ where: { productId, warehouseId }, transaction });
    if (!stock) {
      stock = await Stock.create({ productId, warehouseId, quantity: 0 }, { transaction });
    }

    // Update Stock quantity
    await stock.update({ quantity: stock.quantity + quantity }, { transaction });
    
    // Create Movement Log
    const movement = await StockMovement.create({
      productId,
      warehouseId,
      type: 'IN',
      quantity,
      reference
    }, { transaction });

    await transaction.commit();
    return { stock, movement };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const stockOut = async (movementData) => {
  const { productId, warehouseId, quantity, reference } = movementData;
  
  const transaction = await sequelize.transaction();
  
  try {
    const stock = await Stock.findOne({ where: { productId, warehouseId }, transaction });
    if (!stock) throw new Error('Stock record not found for this product and warehouse');
    
    if (stock.quantity < quantity) {
      throw new Error('Insufficient stock quantity');
    }

    await stock.update({ quantity: stock.quantity - quantity }, { transaction });
    
    const movement = await StockMovement.create({
      productId,
      warehouseId,
      type: 'OUT',
      quantity,
      reference
    }, { transaction });

    await transaction.commit();
    return { stock, movement };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getStockOverview = async () => {
  return await Stock.findAll({
    include: [
      { model: Product, attributes: ['productName', 'sku'] },
      { model: Warehouse, attributes: ['warehouseName', 'location'] }
    ]
  });
};

const getLowStockAlerts = async (threshold = 10) => {
  const { Op } = require('sequelize');
  return await Stock.findAll({
    where: {
      quantity: { [Op.lt]: threshold }
    },
    include: [
      { model: Product, attributes: ['productName', 'sku'] },
      { model: Warehouse, attributes: ['warehouseName', 'location'] }
    ]
  });
};

module.exports = {
  stockIn,
  stockOut,
  getStockOverview,
  getLowStockAlerts,
};
