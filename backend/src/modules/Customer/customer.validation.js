const Joi = require('joi');

const createCustomerSchema = Joi.object({
  phone: Joi.string().optional(),
  address: Joi.string().optional(),
  userId: Joi.string().uuid().required(),
});

const updateCustomerSchema = Joi.object({
  phone: Joi.string().optional(),
  address: Joi.string().optional(),
});

module.exports = {
  createCustomerSchema,
  updateCustomerSchema,
};
