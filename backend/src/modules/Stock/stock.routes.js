const express = require('express');
const stockController = require('./stock.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const roleMiddleware = require('../../shared/middleware/roleMiddleware');
const validationMiddleware = require('../../shared/middleware/validationMiddleware');
const { stockMovementSchema } = require('./stock.validation');

const router = express.Router();

router.use(authMiddleware);

// Only Admin can do Stock In / Out
router.post('/in', roleMiddleware(['ADMIN']), validationMiddleware(stockMovementSchema), stockController.stockIn);
router.post('/out', roleMiddleware(['ADMIN']), validationMiddleware(stockMovementSchema), stockController.stockOut);

// Admin and Supplier can view overview and alerts
router.get('/overview', roleMiddleware(['ADMIN', 'SUPPLIER']), stockController.getStockOverview);
router.get('/low-stock-alerts', roleMiddleware(['ADMIN', 'SUPPLIER']), stockController.getLowStockAlerts);

module.exports = router;
