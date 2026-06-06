const { sendResponse } = require('../utils/responseHandler');

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(res, 403, false, 'Forbidden. You do not have permission to access this resource.');
    }
    next();
  };
};

module.exports = roleMiddleware;
