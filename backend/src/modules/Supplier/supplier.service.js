const { Supplier, User, sequelize } = require('../../models');
const bcrypt = require('bcryptjs');

const getAllSuppliers = async () => {
  return await Supplier.findAll({
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'isActive'] }]
  });
};

const getSupplierById = async (id) => {
  const supplier = await Supplier.findByPk(id, {
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'isActive'] }]
  });
  if (!supplier) throw new Error('Supplier not found');
  return supplier;
};

const getSupplierProfile = async (userId) => {
  const supplier = await Supplier.findOne({ where: { userId } });
  if (!supplier) throw new Error('Supplier profile not found');
  return supplier;
};

const createSupplier = async (supplierData) => {
  const { name, email, password, companyName, gstNumber, phone, address } = supplierData;
  
  if (!email || !password) {
    throw new Error('Email and password are required for the supplier login.');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new Error('User already exists with this email.');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const transaction = await sequelize.transaction();

  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'SUPPLIER'
    }, { transaction });

    const supplier = await Supplier.create({
      userId: user.id,
      companyName,
      gstNumber,
      phone,
      address
    }, { transaction });

    await transaction.commit();
    return supplier;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const updateSupplier = async (id, supplierData) => {
  const supplier = await getSupplierById(id);
  return await supplier.update(supplierData);
};

const deleteSupplier = async (id) => {
  const supplier = await getSupplierById(id);
  await supplier.destroy();
  return true;
};

module.exports = {
  getAllSuppliers,
  getSupplierById,
  getSupplierProfile,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
