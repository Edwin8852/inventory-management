const { sequelize, Invoice, InvoiceItem, Order, OrderItem, PurchaseOrder, PurchaseOrderItem, Product } = require('../../models');

const generateInvoiceNumber = async (type) => {
  const count = await Invoice.count({ where: { type } });
  const prefix = type === 'CUSTOMER' ? 'INV-C' : 'INV-S';
  return `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
};

const generateCustomerInvoice = async (orderId) => {
  const order = await Order.findByPk(orderId, {
    include: [{ model: OrderItem, as: 'items' }]
  });

  if (!order) throw new Error('Order not found');

  const existingInvoice = await Invoice.findOne({ where: { referenceId: orderId, type: 'CUSTOMER' } });
  if (existingInvoice) return existingInvoice;

  const transaction = await sequelize.transaction();

  try {
    const invoiceNumber = await generateInvoiceNumber('CUSTOMER');
    const subTotal = parseFloat(order.totalAmount);
    const gstAmount = subTotal * 0.18; // Flat 18% GST
    const totalAmount = subTotal + gstAmount;

    const invoice = await Invoice.create({
      invoiceNumber,
      type: 'CUSTOMER',
      referenceId: orderId,
      subTotal,
      gstAmount,
      totalAmount,
    }, { transaction });

    for (const item of order.items) {
      await InvoiceItem.create({
        invoiceId: invoice.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.retailPrice,
        total: item.total,
      }, { transaction });
    }

    await transaction.commit();
    return invoice;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const generateSupplierInvoice = async (poId) => {
  const po = await PurchaseOrder.findByPk(poId, {
    include: [{ model: PurchaseOrderItem, as: 'items' }]
  });

  if (!po) throw new Error('Purchase Order not found');

  const existingInvoice = await Invoice.findOne({ where: { referenceId: poId, type: 'SUPPLIER' } });
  if (existingInvoice) return existingInvoice;

  const transaction = await sequelize.transaction();

  try {
    const invoiceNumber = await generateInvoiceNumber('SUPPLIER');
    const subTotal = parseFloat(po.totalAmount);
    const gstAmount = subTotal * 0.18; // Flat 18% GST
    const totalAmount = subTotal + gstAmount;

    const invoice = await Invoice.create({
      invoiceNumber,
      type: 'SUPPLIER',
      referenceId: poId,
      subTotal,
      gstAmount,
      totalAmount,
    }, { transaction });

    for (const item of po.items) {
      await InvoiceItem.create({
        invoiceId: invoice.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.wholesalePrice,
        total: item.total,
      }, { transaction });
    }

    await transaction.commit();
    return invoice;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getInvoices = async (type) => {
  const where = {};
  if (type) where.type = type;
  return await Invoice.findAll({
    where,
    include: [{ model: InvoiceItem, as: 'items', include: [{ model: Product, attributes: ['productName', 'sku'] }] }]
  });
};

const getInvoiceById = async (id) => {
  const invoice = await Invoice.findByPk(id, {
    include: [{ model: InvoiceItem, as: 'items', include: [{ model: Product, attributes: ['productName', 'sku'] }] }]
  });
  if (!invoice) throw new Error('Invoice not found');
  return invoice;
};

module.exports = {
  generateCustomerInvoice,
  generateSupplierInvoice,
  getInvoices,
  getInvoiceById,
};
