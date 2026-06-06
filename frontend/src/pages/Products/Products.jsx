import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2, AlertCircle, Filter } from 'lucide-react';
import { productService } from '../../services/product.service';
import Modal from '../../components/ui/Modal';
import { formatCurrency } from '../../utils/formatCurrency';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [colorFilter, setColorFilter] = useState('');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  
  // Form state
  const initialFormState = {
    productName: '', sku: '', category: '', brand: '', color: '', size: '',
    purchasePrice: 0, sellingPrice: 0, stockQuantity: 0, minimumStock: 10,
    description: '', status: 'ACTIVE', image: null
  };
  const [formData, setFormData] = useState(initialFormState);
  const [imageFile, setImageFile] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productService.getProducts();
      setProducts(res.data.data || []);
    } catch (err) {
      showError('Failed to fetch products.');
    } finally {
      setLoading(false);
    }
  };

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(null), 4000);
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const sizes = [...new Set(products.map(p => p.size).filter(Boolean))];
  const colors = [...new Set(products.map(p => p.color).filter(Boolean))];

  const handleOpenForm = (product = null) => {
    setImageFile(null);
    if (product) {
      setCurrentProduct(product);
      // Map backend fields to frontend state correctly
      setFormData({ 
        productName: product.productName || '',
        sku: product.sku || '',
        category: product.category || '',
        brand: product.brand || '',
        color: product.color || '',
        size: product.size || '',
        purchasePrice: product.wholesalePrice || 0,
        sellingPrice: product.retailPrice || 0,
        stockQuantity: product.stock || 0,
        minimumStock: product.minimumStock || 10,
        description: product.description || '',
        status: product.status || 'ACTIVE',
        image: product.image || null
      });
    } else {
      setCurrentProduct(null);
      setFormData(initialFormState);
    }
    setIsFormModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormModalOpen(false);
    setCurrentProduct(null);
    setImageFile(null);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const payload = new FormData();
      // Map to backend schema
      payload.append('productName', formData.productName);
      payload.append('sku', formData.sku);
      payload.append('category', formData.category);
      payload.append('brand', formData.brand);
      payload.append('color', formData.color);
      payload.append('size', formData.size);
      payload.append('wholesalePrice', formData.purchasePrice);
      payload.append('retailPrice', formData.sellingPrice);
      payload.append('stock', formData.stockQuantity);
      payload.append('status', formData.status);
      
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (currentProduct) {
        await productService.updateProduct(currentProduct.id, payload);
        showSuccess('Product updated successfully.');
      } else {
        await productService.createProduct(payload);
        showSuccess('Product added successfully.');
      }
      handleCloseForm();
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenDelete = (product) => {
    setCurrentProduct(product);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    setFormLoading(true);
    try {
      await productService.deleteProduct(currentProduct.id);
      showSuccess('Product deleted successfully.');
      setIsDeleteModalOpen(false);
      fetchProducts();
    } catch (err) {
      showError('Failed to delete product.');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.productName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter ? p.category === categoryFilter : true;
    const matchesSize = sizeFilter ? p.size === sizeFilter : true;
    const matchesColor = colorFilter ? p.color === colorFilter : true;
    return matchesSearch && matchesCategory && matchesSize && matchesColor;
  });

  const getStockStatus = (stock, minStock) => {
    if (stock <= 0) return { label: 'Out of Stock', color: 'bg-danger text-white' };
    if (stock <= minStock) return { label: 'Low Stock', color: 'bg-warning text-white' };
    return { label: 'Healthy', color: 'bg-success text-white' };
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Product Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage Garments, T-Shirts, and Inventory Metrics</p>
        </div>
        <button 
          onClick={() => handleOpenForm()}
          className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </button>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="mb-4 p-4 bg-green-50 border-l-4 border-success text-success font-medium rounded shadow-sm">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-danger text-danger font-medium rounded shadow-sm">
          {error}
        </div>
      )}

      {/* Toolbar & Filters */}
      <div className="bg-white p-4 rounded-t-xl shadow-sm border-b border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by Product Name or SKU..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <Filter className="w-4 h-4 mr-1" /> Filters:
          </div>
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select 
            value={sizeFilter} 
            onChange={(e) => setSizeFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="">All Sizes</option>
            {sizes.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select 
            value={colorFilter} 
            onChange={(e) => setColorFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="">All Colors</option>
            {colors.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-b-xl shadow-sm flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-4 font-semibold">Image</th>
                <th className="p-4 font-semibold">SKU</th>
                <th className="p-4 font-semibold">Product Name</th>
                <th className="p-4 font-semibold">Details (Cat/Col/Sz)</th>
                <th className="p-4 font-semibold">Selling Price</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold text-center">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-lg font-medium">No products found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const stockStatus = getStockStatus(product.stock, product.minimumStock || 10);
                  const imgUrl = product.image ? `http://localhost:5000${product.image}` : null;
                  return (
                    <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        {imgUrl ? (
                          <img src={imgUrl} alt={product.productName} className="w-12 h-12 rounded object-cover border" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center text-xs text-gray-400">No Img</div>
                        )}
                      </td>
                      <td className="p-4 text-gray-600 font-mono text-sm">{product.sku}</td>
                      <td className="p-4 font-medium text-gray-800">{product.productName}</td>
                      <td className="p-4 text-gray-600 text-sm">
                        {product.category} | {product.color} | {product.size}
                      </td>
                      <td className="p-4 text-gray-800 font-medium">{formatCurrency(product.retailPrice)}</td>
                      <td className="p-4 font-bold text-gray-700">{product.stock}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${stockStatus.color}`}>
                          {stockStatus.label}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button 
                          onClick={() => handleOpenForm(product)}
                          className="p-2 text-primary hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenDelete(product)}
                          className="p-2 text-danger hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={handleCloseForm} 
        title={currentProduct ? 'Edit Product' : 'Add New Product'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
              {formData.image && !imageFile && (
                <p className="text-xs text-gray-500 mt-1">Current image: {formData.image}</p>
              )}
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input 
                type="text" required
                value={formData.productName}
                onChange={(e) => setFormData({...formData, productName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
              <input 
                type="text" required
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input 
                type="text" required
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <input 
                type="text" 
                value={formData.brand}
                onChange={(e) => setFormData({...formData, brand: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
              <input 
                type="text" required
                value={formData.color}
                onChange={(e) => setFormData({...formData, color: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
              <input 
                type="text" required
                value={formData.size}
                onChange={(e) => setFormData({...formData, size: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none uppercase"
                placeholder="S, M, L, XL"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Price</label>
              <input 
                type="number" required min="0" step="0.01"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({...formData, purchasePrice: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price</label>
              <input 
                type="number" required min="0" step="0.01"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({...formData, sellingPrice: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initial Stock</label>
              <input 
                type="number" required min="0"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({...formData, stockQuantity: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Stock Alert</label>
              <input 
                type="number" required min="0"
                value={formData.minimumStock}
                onChange={(e) => setFormData({...formData, minimumStock: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button 
              type="button" 
              onClick={handleCloseForm}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={formLoading}
              className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center"
            >
              {formLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {currentProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Confirm Deletion"
      >
        <div className="text-center">
          <Trash2 className="w-12 h-12 text-danger mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Product?</h3>
          <p className="text-gray-500 mb-6">
            Are you sure you want to delete <span className="font-bold text-gray-800">{currentProduct?.productName}</span> (SKU: {currentProduct?.sku})? 
          </p>
          <div className="flex justify-center space-x-3">
            <button 
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-6 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmDelete}
              disabled={formLoading}
              className="px-6 py-2 bg-danger text-white rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center"
            >
              {formLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Yes, Delete'}
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default Products;
