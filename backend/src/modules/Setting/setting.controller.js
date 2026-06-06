const settingService = require('./setting.service');
const { sendResponse } = require('../../shared/utils/responseHandler');

const getSettings = async (req, res, next) => {
  try {
    const settings = await settingService.getSettings();
    return sendResponse(res, 200, true, 'Settings retrieved', settings);
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    // If a logo file was uploaded, store the path
    if (req.file) {
      req.body.companyLogo = `/uploads/${req.file.filename}`;
    }
    
    const settings = await settingService.updateSettings(req.body);
    return sendResponse(res, 200, true, 'Settings updated', settings);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings
};
