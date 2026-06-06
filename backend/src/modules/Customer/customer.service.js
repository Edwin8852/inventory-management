const { Customer, User } = require('../../models');

const getAllCustomers = async () => {
  return await Customer.findAll({
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'isActive'] }]
  });
};

const getCustomerById = async (id) => {
  const customer = await Customer.findByPk(id, {
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'isActive'] }]
  });
  if (!customer) throw new Error('Customer not found');
  return customer;
};

const getCustomerProfile = async (userId) => {
  const customer = await Customer.findOne({ where: { userId } });
  if (!customer) throw new Error('Customer profile not found');
  return customer;
};

const createCustomer = async (customerData) => {
  return await Customer.create(customerData);
};

const updateCustomer = async (id, customerData) => {
  const customer = await getCustomerById(id);
  return await customer.update(customerData);
};

const deleteCustomer = async (id) => {
  const customer = await getCustomerById(id);
  await customer.destroy();
  return true;
};

const getOrderHistory = async (userId) => {
  // Placeholder for order history. To be implemented in Phase 3
  return [];
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  getCustomerProfile,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getOrderHistory,
};
