const { sendResponse } = require('../utils/responseHandler');

const validationMiddleware = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      return sendResponse(res, 400, false, 'Validation Error', errorMessages);
    }
    
    // Replace req.body with validated value (applies defaults, type casting, etc)
    req.body = value;
    next();
  };
};

module.exports = validationMiddleware;
