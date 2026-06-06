import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { supplierService } from '../../services/supplier.service';
import { warehouseService } from '../../services/warehouse.service';
import { productService } from '../../services/product.service';
import { purchaseService } from '../../services/purchase.service';

const CreatePurchaseModal = ({ isOpen, onClose, onPurchaseCreated }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    supplierId: '',
    warehouseId: '',
    items: [{ productId: '', quantity: 1, wholesalePrice: 0 }]
  });

  useEffect(() => {
    if (isOpen) {
      fetchFormData();
      setFormData({
        supplierId: '',
        warehouseId: '',
        items: [{ productId: '', quantity: 1, wholesalePrice: 0 }]
      });
      setError(null);
    }
  }, [isOpen]);

  const fetchFormData = async () => {
    setLoading(true);
    try {
      const [suppRes, wareRes, prodRes] = await Promise.all([
        supplierService.getSuppliers(),
        warehouseService.getWarehouses(),
        productService.getProducts()
      ]);
      setSuppliers(suppRes.data?.data || []);
      setWarehouses(wareRes.data?.data || []);
      setProducts(prodRes.data?.data || []);
    } catch (err) {
      setError('Failed to fetch data for the form.');
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    
    // Auto-fill price if product changes
    if (field === 'productId') {
      const selectedProd = products.find(p => p.id === value);
      if (selectedProd) {
        newItems[index].wholesalePrice = selectedProd.wholesalePrice || 0;
      }
    }
    
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: '', quantity: 1, wholesalePrice: 0 }]
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (!formData.supplierId || !formData.warehouseId || formData.items.length === 0) {
        throw new Error('Please fill in all required fields and add at least one item.');
      }
      // Ensure valid numbers
      const processedData = {
        ...formData,
        items: formData.items.map(i => ({
          ...i,
          quantity: Number(i.quantity),
          wholesalePrice: Number(i.wholesalePrice)
        }))
      };
      await purchaseService.createPurchase(processedData);
      onPurchaseCreated();
      onClose();
    } catch (err) {
      setError(err.message || err.response?.data?.message || 'Failed to create Purchase Order.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalAmount = formData.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.wholesalePrice)), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Purchase Order">
      {loading ? (
        <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-danger text-sm rounded border border-red-100">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier *</label>
              <select required value={formData.supplierId} onChange={(e) => setFormData({...formData, supplierId: e.target.value})} className="w-full p-2 border rounded-lg focus:ring-primary focus:border-primary">
                <option value="">Select Supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.companyName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination Warehouse *</label>
              <select required value={formData.warehouseId} onChange={(e) => setFormData({...formData, warehouseId: e.target.value})} className="w-full p-2 border rounded-lg focus:ring-primary focus:border-primary">
                <option value="">Select Warehouse</option>
                {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouseName}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-bold text-gray-800 border-b w-full pb-2">Order Items</h4>
            </div>
            {formData.items.map((item, index) => (
              <div key={index} className="flex gap-2 items-start mb-2">
                <div className="flex-1">
                  <select required value={item.productId} onChange={(e) => handleItemChange(index, 'productId', e.target.value)} className="w-full p-2 border rounded-lg text-sm">
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.productName} ({p.sku})</option>)}
                  </select>
                </div>
                <div className="w-24">
                  <input type="number" min="1" required value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} placeholder="Qty" className="w-full p-2 border rounded-lg text-sm" />
                </div>
                <div className="w-32">
                  <input type="number" min="0" step="0.01" required value={item.wholesalePrice} onChange={(e) => handleItemChange(index, 'wholesalePrice', e.target.value)} placeholder="Price" className="w-full p-2 border rounded-lg text-sm" />
                </div>
                {formData.items.length > 1 && (
                  <button type="button" onClick={() => removeItem(index)} className="p-2 text-danger hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addItem} className="mt-2 text-sm text-primary font-medium hover:underline flex items-center">
              <Plus className="w-4 h-4 mr-1" /> Add Another Item
            </button>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg text-right">
            <span className="text-gray-500 text-sm mr-2">Estimated Total:</span>
            <span className="text-xl font-bold text-gray-800">${totalAmount.toFixed(2)}</span>
          </div>

          <div className="flex justify-end pt-4 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg mr-2 hover:bg-gray-200">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-primary text-white rounded-lg flex items-center hover:bg-indigo-700 disabled:opacity-70">
              {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Create Order
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CreatePurchaseModal;
