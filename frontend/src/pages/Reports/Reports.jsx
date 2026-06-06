import React, { useState, useEffect } from 'react';
import { Download, PieChart, BarChart2, FileText, Loader2 } from 'lucide-react';
import { invoiceService } from '../../services/invoice.service';
import { productService } from '../../services/product.service';
import { formatCurrency } from '../../utils/formatCurrency';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [loading, setLoading] = useState(true);
  
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, prodRes] = await Promise.all([
        invoiceService.getInvoices().catch(() => ({ data: { data: [] } })),
        productService.getProducts().catch(() => ({ data: { data: [] } }))
      ]);
      setInvoices(invRes.data.data || []);
      setProducts(prodRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (filename, data, headers) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + data.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSales = () => {
    const sales = invoices.filter(i => i.type === 'CUSTOMER');
    const headers = ['Invoice No', 'Date', 'Tax Amount', 'Total Amount'];
    const data = sales.map(s => [
      s.invoiceNumber,
      new Date(s.createdAt).toLocaleDateString(),
      s.taxAmount,
      s.totalAmount
    ]);
    exportToCSV('Sales_Report.csv', data, headers);
  };

  const handleExportInventory = () => {
    const headers = ['SKU', 'Product Name', 'Category', 'Stock Qty', 'Retail Price', 'Total Value'];
    const data = products.map(p => [
      p.sku,
      p.productName,
      p.category,
      p.stock,
      p.retailPrice,
      (p.stock * p.retailPrice).toFixed(2)
    ]);
    exportToCSV('Inventory_Report.csv', data, headers);
  };

  if (loading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports Center</h1>
          <p className="text-sm text-gray-500">Generate, view, and export your ERP analytics data.</p>
        </div>
      </div>

      <div className="flex gap-4">
        {/* Sidebar Tabs */}
        <div className="w-64 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <button 
            onClick={() => setActiveTab('sales')}
            className={`p-4 flex items-center text-sm font-medium transition-colors ${activeTab === 'sales' ? 'bg-indigo-50 border-r-4 border-primary text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <PieChart className="w-4 h-4 mr-3" /> Sales Report
          </button>
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`p-4 flex items-center text-sm font-medium transition-colors ${activeTab === 'inventory' ? 'bg-indigo-50 border-r-4 border-primary text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <BarChart2 className="w-4 h-4 mr-3" /> Inventory Report
          </button>
          <button 
            onClick={() => setActiveTab('gst')}
            className={`p-4 flex items-center text-sm font-medium transition-colors ${activeTab === 'gst' ? 'bg-indigo-50 border-r-4 border-primary text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <FileText className="w-4 h-4 mr-3" /> GST & Tax Report
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
          {activeTab === 'sales' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-800">Customer Sales Report</h2>
                <button onClick={handleExportSales} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center">
                  <Download className="w-4 h-4 mr-2" /> Export CSV
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4">A complete breakdown of all customer orders, billing totals, and dates.</p>
              
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 font-bold mb-1">TOTAL INVOICES</p>
                  <p className="text-2xl font-black text-gray-800">{invoices.filter(i => i.type === 'CUSTOMER').length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 font-bold mb-1">TOTAL REVENUE</p>
                  <p className="text-2xl font-black text-primary">
                    {formatCurrency(invoices.filter(i => i.type === 'CUSTOMER').reduce((acc, i) => acc + Number(i.totalAmount), 0))}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-800">Inventory Valuation Report</h2>
                <button onClick={handleExportInventory} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center">
                  <Download className="w-4 h-4 mr-2" /> Export CSV
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4">Stock levels and total valuation based on retail prices.</p>
              
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 font-bold mb-1">TOTAL PRODUCTS</p>
                  <p className="text-2xl font-black text-gray-800">{products.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <p className="text-xs text-gray-500 font-bold mb-1">STOCK VALUATION</p>
                  <p className="text-2xl font-black text-success">
                    {formatCurrency(products.reduce((acc, p) => acc + (p.stock * p.retailPrice), 0))}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gst' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-800">GST Collection Report</h2>
              </div>
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="bg-white p-4 rounded-lg shadow-sm w-1/3">
                  <p className="text-xs text-gray-500 font-bold mb-1">TOTAL TAX COLLECTED</p>
                  <p className="text-2xl font-black text-warning">
                    {formatCurrency(invoices.reduce((acc, i) => acc + Number(i.taxAmount), 0))}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
