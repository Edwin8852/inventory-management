const express = require('express');
const productController = require('./product.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const roleMiddleware = require('../../shared/middleware/roleMiddleware');
const validationMiddleware = require('../../shared/middleware/validationMiddleware');
const { createProductSchema, updateProductSchema } = require('./product.validation');
const upload = require('../../shared/middleware/uploadMiddleware');

const router = express.Router();

// Publicly authenticated endpoints (All roles can view products)
router.use(authMiddleware);

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// Admin only endpoints
router.use(roleMiddleware(['ADMIN']));

router.post('/', upload.single('image'), validationMiddleware(createProductSchema), productController.createProduct);
router.put('/:id', upload.single('image'), validationMiddleware(updateProductSchema), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
