const Joi = require('joi');

const createProductSchema = Joi.object({
  productName: Joi.string().required(),
  sku: Joi.string().required(),
  category: Joi.string().optional(),
  brand: Joi.string().optional(),
  description: Joi.string().optional(),
  retailPrice: Joi.number().precision(2).required(),
  wholesalePrice: Joi.number().precision(2).required(),
  stock: Joi.number().integer().min(0).optional(),
  color: Joi.string().optional(),
  size: Joi.string().optional(),
  image: Joi.string().optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK').optional(),
});

const updateProductSchema = Joi.object({
  productName: Joi.string().optional(),
  sku: Joi.string().optional(),
  category: Joi.string().optional(),
  brand: Joi.string().optional(),
  description: Joi.string().optional(),
  retailPrice: Joi.number().precision(2).optional(),
  wholesalePrice: Joi.number().precision(2).optional(),
  stock: Joi.number().integer().min(0).optional(),
  color: Joi.string().optional(),
  size: Joi.string().optional(),
  image: Joi.string().optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK').optional(),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
};
