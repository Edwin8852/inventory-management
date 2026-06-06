import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle, ArrowUpRight, ArrowDownRight, Layers, Activity } from 'lucide-react';
import { inventoryService } from '../../services/inventory.service';
import Modal from '../../components/ui/Modal';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [adjustType, setAdjustType] = useState('IN'); // 'IN' or 'OUT'
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustNotes, setAdjustNotes] = useState('');
  
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => { fetchInventory(); }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getInventory();
      setInventory(res.data.data || []);
    } catch (err) {
      showError('Failed to fetch inventory.');
    } finally {
      setLoading(false);
    }
  };

  const showError = (msg) => { setError(msg); setTimeout(() => setError(null), 4000); };
  const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

  const handleOpenAdjust = (product, type) => {
    setCurrentProduct(product);
    setAdjustType(type);
    setAdjustQty(1);
    setAdjustNotes('');
    setIsAdjustModalOpen(true);
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        productId: currentProduct.productId,
        warehouseId: currentProduct.warehouseId,
        quantity: adjustQty,
        reference: adjustNotes || 'Manual Adjustment'
      };
      
      if (adjustType === 'IN') {
        await inventoryService.stockIn(payload);
      } else {
        await inventoryService.stockOut(payload);
      }
      
      showSuccess(`Stock ${adjustType === 'IN' ? 'added' : 'deducted'} successfully.`);
      setIsAdjustModalOpen(false);
      fetchInventory();
    } catch (err) {
      showError(err.response?.data?.message || 'Stock adjustment failed. API endpoint may not be implemented.');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = inventory.filter(s => 
    s.Product?.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.Product?.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.Warehouse?.warehouseName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const outOfStockCount = inventory.filter(s => s.quantity <= 0).length;
  // Let's assume a generic threshold of 10 for low stock since minimumStock might not be loaded eagerly
  const lowStockCount = inventory.filter(s => s.quantity > 0 && s.quantity <= 10).length;
  const healthyCount = inventory.length - outOfStockCount - lowStockCount;

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Inventory Dashboard</h1>
        <p className="text-sm text-gray-500">Monitor stock health and perform manual adjustments</p>
      </div>

      {successMsg && <div className="mb-4 p-4 bg-green-50 border-l-4 border-success text-success font-medium rounded shadow-sm">{successMsg}</div>}
      {error && <div className="mb-4 p-4 bg-red-50 border-l-4 border-danger text-danger font-medium rounded shadow-sm">{error}</div>}

      {/* Dashboard KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-12 h-12 bg-indigo-50 text-primary rounded-full flex items-center justify-center mr-4"><Layers className="w-6 h-6" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Total Items</p><p className="text-xl font-bold">{inventory.length}</p></div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-12 h-12 bg-green-50 text-success rounded-full flex items-center justify-center mr-4"><Activity className="w-6 h-6" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Healthy Stock</p><p className="text-xl font-bold">{healthyCount}</p></div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-12 h-12 bg-yellow-50 text-warning rounded-full flex items-center justify-center mr-4"><ArrowDownRight className="w-6 h-6" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Low Stock</p><p className="text-xl font-bold">{lowStockCount}</p></div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-12 h-12 bg-red-50 text-danger rounded-full flex items-center justify-center mr-4"><AlertCircle className="w-6 h-6" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Out of Stock</p><p className="text-xl font-bold text-danger">{outOfStockCount}</p></div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-t-xl shadow-sm border-b border-gray-100 flex justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Search Inventory by SKU or Name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" />
        </div>
      </div>

      <div className="bg-white rounded-b-xl shadow-sm flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-4 font-semibold">SKU</th>
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">In Stock</th>
                <th className="p-4 font-semibold">Min Stock</th>
                <th className="p-4 font-semibold text-center">Status</th>
                <th className="p-4 font-semibold text-right">Manual Adjustments</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
              ) : filtered.map(s => {
                const isOutOfStock = s.quantity <= 0;
                const isLowStock = s.quantity > 0 && s.quantity <= 10;
                return (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-mono text-gray-500 text-sm">{s.Product?.sku}</td>
                    <td className="p-4 font-medium text-gray-800">
                      {s.Product?.productName}
                      <div className="text-xs text-gray-400 font-normal">{s.Warehouse?.warehouseName}</div>
                    </td>
                    <td className="p-4 text-lg font-bold text-gray-800">{s.quantity}</td>
                    <td className="p-4 text-gray-500">10</td>
                    <td className="p-4 text-center">
                      {isOutOfStock ? <span className="bg-danger text-white px-2 py-1 rounded-full text-xs font-medium">Out of Stock</span> :
                       isLowStock ? <span className="bg-warning text-white px-2 py-1 rounded-full text-xs font-medium">Low Stock</span> :
                       <span className="bg-success text-white px-2 py-1 rounded-full text-xs font-medium">Healthy</span>}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => handleOpenAdjust(s, 'IN')} className="px-3 py-1 bg-green-50 text-success rounded font-medium hover:bg-green-100 transition-colors inline-flex items-center text-sm">
                        <ArrowUpRight className="w-4 h-4 mr-1" /> Stock In
                      </button>
                      <button onClick={() => handleOpenAdjust(s, 'OUT')} className="px-3 py-1 bg-red-50 text-danger rounded font-medium hover:bg-red-100 transition-colors inline-flex items-center text-sm">
                        <ArrowDownRight className="w-4 h-4 mr-1" /> Stock Out
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} title={`Stock ${adjustType} - ${currentProduct?.Product?.sku}`}>
        <form onSubmit={handleStockAdjustment} className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg mb-4 text-sm text-gray-600">
            Current Stock for <strong>{currentProduct?.Product?.productName}</strong> in <strong>{currentProduct?.Warehouse?.warehouseName}</strong> is <strong className="text-gray-900 text-lg ml-1">{currentProduct?.quantity}</strong>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adjustment Quantity</label>
            <input type="number" required min="1" value={adjustQty} onChange={(e) => setAdjustQty(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason / Notes</label>
            <textarea rows="2" value={adjustNotes} onChange={(e) => setAdjustNotes(e.target.value)} placeholder="e.g. Damaged goods, Audit correction..." className="w-full px-3 py-2 border rounded-lg resize-none focus:ring-2 focus:ring-primary focus:outline-none"></textarea>
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsAdjustModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg">Cancel</button>
            <button type="submit" disabled={actionLoading} className={`px-4 py-2 text-white rounded-lg flex items-center ${adjustType === 'IN' ? 'bg-success hover:bg-green-600' : 'bg-danger hover:bg-red-600'}`}>
              {actionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm {adjustType}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Inventory;
