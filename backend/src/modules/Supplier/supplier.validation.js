const Joi = require('joi');

const createSupplierSchema = Joi.object({
  companyName: Joi.string().required(),
  gstNumber: Joi.string().optional(),
  phone: Joi.string().optional(),
  address: Joi.string().optional(),
  userId: Joi.string().uuid().required(),
});

const updateSupplierSchema = Joi.object({
  companyName: Joi.string().optional(),
  gstNumber: Joi.string().optional(),
  phone: Joi.string().optional(),
  address: Joi.string().optional(),
});

module.exports = {
  createSupplierSchema,
  updateSupplierSchema,
};
