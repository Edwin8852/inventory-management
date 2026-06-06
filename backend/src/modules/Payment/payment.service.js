const { Payment, Invoice } = require('../../models');

const recordPayment = async (paymentData) => {
  const { invoiceId, paymentMethod, amount, transactionId } = paymentData;

  const invoice = await Invoice.findByPk(invoiceId);
  if (!invoice) throw new Error('Invoice not found');

  const existingPayments = await Payment.sum('amount', { where: { invoiceId, status: 'Paid' } });
  const totalPaid = existingPayments || 0;

  if (totalPaid + amount > invoice.totalAmount) {
    throw new Error('Payment amount exceeds invoice total amount');
  }

  const payment = await Payment.create({
    invoiceId,
    paymentMethod,
    amount,
    transactionId,
    status: 'Paid',
  });

  return payment;
};

const getPayments = async () => {
  return await Payment.findAll({
    include: [{ model: Invoice }]
  });
};

const getPaymentById = async (id) => {
  const payment = await Payment.findByPk(id, {
    include: [{ model: Invoice }]
  });
  if (!payment) throw new Error('Payment not found');
  return payment;
};

module.exports = {
  recordPayment,
  getPayments,
  getPaymentById,
};
