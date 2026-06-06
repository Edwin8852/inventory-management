const productService = require('./product.service');
const { sendResponse } = require('../../shared/utils/responseHandler');

const getProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    // Transform output based on role (e.g. Suppliers get wholesale, Customers get retail)
    const role = req.user.role;
    
    const transformedProducts = products.map(p => {
      let product = p.toJSON();
      if (role === 'CUSTOMER') {
        delete product.wholesalePrice;
        delete product.Stocks; // Customers don't need warehouse stock details
      } else if (role === 'SUPPLIER') {
        delete product.retailPrice;
      }
      return product;
    });

    return sendResponse(res, 200, true, 'Products retrieved successfully', transformedProducts);
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    let pJson = product.toJSON();
    if (req.user.role === 'CUSTOMER') {
      delete pJson.wholesalePrice;
      delete pJson.Stocks; // Customers don't need warehouse stock details
    } else if (req.user.role === 'SUPPLIER') {
      delete pJson.retailPrice;
    }
    return sendResponse(res, 200, true, 'Product retrieved successfully', pJson);
  } catch (error) {
    if (error.message === 'Product not found') {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.image = '/uploads/' + req.file.filename;
    }
    const product = await productService.createProduct(req.body);
    return sendResponse(res, 201, true, 'Product created successfully', product);
  } catch (error) {
    if (error.message === 'Product with this SKU already exists') {
      return sendResponse(res, 400, false, error.message);
    }
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.image = '/uploads/' + req.file.filename;
    }
    const product = await productService.updateProduct(req.params.id, req.body);
    return sendResponse(res, 200, true, 'Product updated successfully', product);
  } catch (error) {
    if (error.message === 'Product not found') {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    return sendResponse(res, 200, true, 'Product deleted successfully');
  } catch (error) {
    if (error.message === 'Product not found') {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
