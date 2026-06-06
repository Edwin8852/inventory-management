const { sequelize, Order, OrderItem, Product, Customer } = require('../../models');
const stockService = require('../Stock/stock.service');

const generateOrderNumber = async () => {
  const count = await Order.count();
  return `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
};

const createOrder = async (customerId, orderData) => {
  const { items } = orderData;
  const transaction = await sequelize.transaction();

  try {
    const orderNumber = await generateOrderNumber();
    let totalAmount = 0;

    const processedItems = items.map(item => {
      const itemTotal = item.quantity * item.retailPrice;
      totalAmount += itemTotal;
      return { ...item, total: itemTotal };
    });

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);

    const order = await Order.create({
      orderNumber,
      customerId,
      totalAmount,
      status: 'Order Placed',
      deliveryDate
    }, { transaction });

    for (let item of processedItems) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        retailPrice: item.retailPrice,
        total: item.total,
      }, { transaction });

      // Automatic Stock Deduction per item
      await stockService.stockOut({
        productId: item.productId,
        warehouseId: item.warehouseId,
        quantity: item.quantity,
        reference: order.orderNumber
      });
    }

    await transaction.commit();

    // Auto generate invoice on order creation
    try {
      const invService = require('../Invoice/invoice.service');
      await invService.generateCustomerInvoice(order.id);
    } catch (err) {
      console.error('Auto Invoice Gen Failed:', err);
    }

    return order;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getOrders = async (userRole, userId) => {
  const where = {};
  if (userRole === 'CUSTOMER') {
    const customer = await Customer.findOne({ where: { userId } });
    if (customer) {
      where.customerId = customer.id;
    } else {
      return [];
    }
  }

  return await Order.findAll({
    where,
    include: [{ model: Customer, attributes: ['phone', 'address'] }]
  });
};

const getOrderById = async (id, userRole, userId) => {
  const order = await Order.findByPk(id, {
    include: [
      { model: OrderItem, as: 'items', include: [{ model: Product, attributes: ['productName', 'sku'] }] },
      { model: Customer, attributes: ['userId', 'phone', 'address'] }
    ]
  });

  if (!order) throw new Error('Order not found');

  if (userRole === 'CUSTOMER' && order.Customer.userId !== userId) {
    throw new Error('Access denied');
  }

  return order;
};

const updateOrderStatus = async (id, statusData) => {
  const { status } = statusData;
  const order = await Order.findByPk(id);
  if (!order) throw new Error('Order not found');

  const transaction = await sequelize.transaction();
  try {
    await order.update({ status }, { transaction });
    await transaction.commit();

    return order;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
