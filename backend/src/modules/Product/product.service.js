const { Product, Stock, Warehouse } = require('../../models');

const getAllProducts = async () => {
  return await Product.findAll({
    include: [
      {
        model: Stock,
        include: [{ model: Warehouse, attributes: ['warehouseName', 'location'] }]
      }
    ]
  });
};

const getProductById = async (id) => {
  const product = await Product.findByPk(id, {
    include: [
      {
        model: Stock,
        include: [{ model: Warehouse, attributes: ['warehouseName', 'location'] }]
      }
    ]
  });
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};

const createProduct = async (productData) => {
  const existingProduct = await Product.findOne({ where: { sku: productData.sku } });
  if (existingProduct) {
    throw new Error('Product with this SKU already exists');
  }
  return await Product.create(productData);
};

const updateProduct = async (id, productData) => {
  const product = await getProductById(id);
  return await product.update(productData);
};

const deleteProduct = async (id) => {
  const product = await getProductById(id);
  await product.destroy();
  return true;
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
