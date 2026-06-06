const poService = require('./purchaseOrder.service');
const { Supplier } = require('../../models');
const { sendResponse } = require('../../shared/utils/responseHandler');

const createPurchaseOrder = async (req, res, next) => {
  try {
    let poData = { ...req.body };
    if (req.user.role === 'SUPPLIER') {
      const supplier = await Supplier.findOne({ where: { userId: req.user.id } });
      if (!supplier) return sendResponse(res, 403, false, 'Supplier profile not found');
      poData.supplierId = supplier.id;
    }
    const po = await poService.createPurchaseOrder(poData);
    return sendResponse(res, 201, true, 'Purchase Order created successfully', po);
  } catch (error) {
    next(error);
  }
};

const getPurchaseOrders = async (req, res, next) => {
  try {
    const pos = await poService.getPurchaseOrders(req.user.role, req.user.id);
    return sendResponse(res, 200, true, 'Purchase Orders retrieved successfully', pos);
  } catch (error) {
    next(error);
  }
};

const getPurchaseOrderById = async (req, res, next) => {
  try {
    const po = await poService.getPurchaseOrderById(req.params.id, req.user.role, req.user.id);
    return sendResponse(res, 200, true, 'Purchase Order retrieved successfully', po);
  } catch (error) {
    if (error.message === 'Purchase Order not found' || error.message === 'Access denied') {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

const updatePOStatus = async (req, res, next) => {
  try {
    const po = await poService.updatePOStatus(req.params.id, req.body);
    return sendResponse(res, 200, true, 'Purchase Order status updated', po);
  } catch (error) {
    if (error.message.includes('Cannot change status')) return sendResponse(res, 400, false, error.message);
    if (error.message === 'Purchase Order not found') return sendResponse(res, 404, false, error.message);
    next(error);
  }
};

module.exports = {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrderById,
  updatePOStatus,
};
