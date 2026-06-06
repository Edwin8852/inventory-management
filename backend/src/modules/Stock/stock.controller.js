const stockService = require('./stock.service');
const { sendResponse } = require('../../shared/utils/responseHandler');

const stockIn = async (req, res, next) => {
  try {
    const result = await stockService.stockIn(req.body);
    return sendResponse(res, 200, true, 'Stock IN successful', result);
  } catch (error) {
    if (['Product not found', 'Warehouse not found'].includes(error.message)) {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

const stockOut = async (req, res, next) => {
  try {
    const result = await stockService.stockOut(req.body);
    return sendResponse(res, 200, true, 'Stock OUT successful', result);
  } catch (error) {
    if (['Stock record not found for this product and warehouse', 'Insufficient stock quantity'].includes(error.message)) {
      return sendResponse(res, 400, false, error.message);
    }
    next(error);
  }
};

const getStockOverview = async (req, res, next) => {
  try {
    const stocks = await stockService.getStockOverview();
    return sendResponse(res, 200, true, 'Stock overview retrieved', stocks);
  } catch (error) {
    next(error);
  }
};

const getLowStockAlerts = async (req, res, next) => {
  try {
    const threshold = req.query.threshold ? parseInt(req.query.threshold) : 10;
    const alerts = await stockService.getLowStockAlerts(threshold);
    return sendResponse(res, 200, true, 'Low stock alerts retrieved', alerts);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  stockIn,
  stockOut,
  getStockOverview,
  getLowStockAlerts,
};
