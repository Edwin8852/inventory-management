const Joi = require('joi');

const createPOSchema = Joi.object({
  supplierId: Joi.string().uuid().required(),
  warehouseId: Joi.string().uuid().required(),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      wholesalePrice: Joi.number().precision(2).required(),
    })
  ).min(1).required(),
});

const updatePOStatusSchema = Joi.object({
  status: Joi.string().valid('Draft', 'Approved', 'Processing', 'Delivered', 'Cancelled').required(),
});

module.exports = {
  createPOSchema,
  updatePOStatusSchema,
};
