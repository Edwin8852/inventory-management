const Joi = require('joi');

const createOrderSchema = Joi.object({
  customerId: Joi.string().uuid().optional(),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      retailPrice: Joi.number().precision(2).required(),
      warehouseId: Joi.string().uuid().required(), // Needed to deduct stock from a specific location
    })
  ).min(1).required(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered').required(),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
};
