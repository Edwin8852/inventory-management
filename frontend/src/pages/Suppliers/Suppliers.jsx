import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { supplierService } from '../../services/supplier.service';
import Modal from '../../components/ui/Modal';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({ companyName: '', phone: '', address: '', gstNumber: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await supplierService.getSuppliers();
      setSuppliers(res.data.data);
    } catch (err) {
      showError('Failed to fetch suppliers.');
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

  // Form Handlers
  const handleOpenForm = (supplier = null) => {
    if (supplier) {
      setCurrentSupplier(supplier);
      setFormData({ 
        companyName: supplier.companyName || '', 
        phone: supplier.phone || '', 
        address: supplier.address || '', 
        gstNumber: supplier.gstNumber || '' 
      });
    } else {
      setCurrentSupplier(null);
      setFormData({ companyName: '', phone: '', address: '', gstNumber: '' });
    }
    setIsFormModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormModalOpen(false);
    setCurrentSupplier(null);
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      if (currentSupplier) {
        await supplierService.updateSupplier(currentSupplier.id, formData);
        showSuccess('Supplier updated successfully.');
      } else {
        await supplierService.createSupplier(formData);
        showSuccess('Supplier added successfully.');
      }
      handleCloseForm();
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save supplier.');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Handlers
  const handleOpenDelete = (supplier) => {
    setCurrentSupplier(supplier);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    setFormLoading(true);
    try {
      await supplierService.deleteSupplier(currentSupplier.id);
      showSuccess('Supplier deleted successfully.');
      setIsDeleteModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      showError('Failed to delete supplier. Ensure no products are tied to it.');
    } finally {
      setFormLoading(false);
    }
  };

  // Search Filter
  const filteredSuppliers = suppliers.filter(sup => 
    sup.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sup.phone?.includes(searchQuery) ||
    sup.gstNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Supplier Management</h1>
          <p className="text-gray-500 text-sm mt-1">View, add, and manage your suppliers</p>
        </div>
        <button 
          onClick={() => handleOpenForm()}
          className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Supplier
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

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-t-xl shadow-sm border-b border-gray-100 flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by company name, phone, or GST..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-b-xl shadow-sm flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-4 font-semibold">Company Name</th>
                <th className="p-4 font-semibold">Phone</th>
                <th className="p-4 font-semibold">GST Number</th>
                <th className="p-4 font-semibold">Address</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-lg font-medium">No suppliers found</p>
                      <p className="text-sm">Try adjusting your search or add a new supplier.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((sup) => (
                  <tr key={sup.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-800">{sup.companyName}</td>
                    <td className="p-4 text-gray-600">{sup.phone}</td>
                    <td className="p-4 text-gray-600 font-mono text-sm">{sup.gstNumber || 'N/A'}</td>
                    <td className="p-4 text-gray-600 truncate max-w-xs">{sup.address}</td>
                    <td className="p-4 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenForm(sup)}
                        className="p-2 text-primary hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleOpenDelete(sup)}
                        className="p-2 text-danger hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Basic Pagination Placeholder */}
        {!loading && filteredSuppliers.length > 0 && (
          <div className="p-4 border-t border-gray-100 text-sm text-gray-500 text-center">
            Showing {filteredSuppliers.length} suppliers
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={handleCloseForm} 
        title={currentSupplier ? 'Edit Supplier' : 'Add New Supplier'}
      >
        <form onSubmit={handleSaveSupplier} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input 
              type="text" 
              required
              value={formData.companyName}
              onChange={(e) => setFormData({...formData, companyName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="Acme Garments Ltd."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input 
              type="text" 
              required
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="+91 9876543210"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GST Number</label>
            <input 
              type="text" 
              value={formData.gstNumber}
              onChange={(e) => setFormData({...formData, gstNumber: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none uppercase"
              placeholder="22AAAAA0000A1Z5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <textarea 
              required
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none resize-none"
              placeholder="123 Textile Market, Mumbai"
            ></textarea>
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
              {currentSupplier ? 'Update Supplier' : 'Save Supplier'}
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Supplier?</h3>
          <p className="text-gray-500 mb-6">
            Are you sure you want to delete <span className="font-bold text-gray-800">{currentSupplier?.companyName}</span>? 
            This action cannot be undone.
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

export default Suppliers;
