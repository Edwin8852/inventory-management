const express = require('express');
const settingController = require('./setting.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const roleMiddleware = require('../../shared/middleware/roleMiddleware');
const upload = require('../../shared/middleware/uploadMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', roleMiddleware(['ADMIN', 'SUPPLIER', 'CUSTOMER']), settingController.getSettings);
router.put('/', roleMiddleware(['ADMIN', 'SUPPLIER', 'CUSTOMER']), upload.single('companyLogo'), settingController.updateSettings);

module.exports = router;
