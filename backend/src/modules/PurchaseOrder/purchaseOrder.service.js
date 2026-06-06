const { sequelize, PurchaseOrder, PurchaseOrderItem, Product, Supplier, Warehouse } = require('../../models');
const stockService = require('../Stock/stock.service');

const generatePONumber = async () => {
  const count = await PurchaseOrder.count();
  return `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
};

const createPurchaseOrder = async (poData) => {
  const { supplierId, warehouseId, items } = poData;
  const transaction = await sequelize.transaction();

  try {
    const poNumber = await generatePONumber();
    let totalAmount = 0;

    // Calculate total amount
    const processedItems = items.map(item => {
      const itemTotal = item.quantity * item.wholesalePrice;
      totalAmount += itemTotal;
      return {
        ...item,
        total: itemTotal,
      };
    });

    const po = await PurchaseOrder.create({
      poNumber,
      supplierId,
      warehouseId,
      totalAmount,
      status: 'Draft',
    }, { transaction });

    for (let item of processedItems) {
      await PurchaseOrderItem.create({
        poId: po.id,
        productId: item.productId,
        quantity: item.quantity,
        wholesalePrice: item.wholesalePrice,
        total: item.total,
      }, { transaction });
    }

    await transaction.commit();

    // Generate Supplier Invoice upon PO creation
    try {
      const invService = require('../Invoice/invoice.service');
      await invService.generateSupplierInvoice(po.id);
    } catch (err) {
      console.error('Auto Invoice Gen Failed:', err);
    }

    return po;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getPurchaseOrders = async (userRole, userId) => {
  const where = {};
  if (userRole === 'SUPPLIER') {
    const supplier = await Supplier.findOne({ where: { userId } });
    if (supplier) {
      where.supplierId = supplier.id;
    } else {
      return [];
    }
  }

  return await PurchaseOrder.findAll({
    where,
    include: [
      { model: Supplier, attributes: ['companyName'] },
      { model: Warehouse, attributes: ['warehouseName'] }
    ]
  });
};

const getPurchaseOrderById = async (id, userRole, userId) => {
  const po = await PurchaseOrder.findByPk(id, {
    include: [
      { model: PurchaseOrderItem, as: 'items', include: [{ model: Product, attributes: ['productName', 'sku'] }] },
      { model: Supplier, attributes: ['companyName', 'gstNumber', 'address', 'userId'] },
      { model: Warehouse, attributes: ['warehouseName', 'location'] }
    ]
  });
  if (!po) throw new Error('Purchase Order not found');

  if (userRole === 'SUPPLIER' && po.Supplier.userId !== userId) {
    throw new Error('Access denied');
  }

  return po;
};

const updatePOStatus = async (id, statusData) => {
  const { status } = statusData;
  const po = await getPurchaseOrderById(id);
  
  if (po.status === 'Delivered' || po.status === 'Cancelled') {
    throw new Error(`Cannot change status of a ${po.status} PO`);
  }

  const transaction = await sequelize.transaction();
  try {
    await po.update({ status }, { transaction });

    // Auto stock addition on Delivery
    if (status === 'Delivered') {
      const items = po.items;
      for (const item of items) {
        await stockService.stockIn({
          productId: item.productId,
          warehouseId: po.warehouseId,
          quantity: item.quantity,
          reference: po.poNumber
        }); 
      }
    }
    await transaction.commit();
    
    return po;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrderById,
  updatePOStatus,
};
