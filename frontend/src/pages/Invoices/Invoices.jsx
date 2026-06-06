import React, { useState, useEffect } from 'react';
import { invoiceService } from '../../services/invoice.service';
import { FileText, Printer, Download, Search, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await invoiceService.getInvoices();
      setInvoices(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch invoices', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = (invoice, isThermal = false) => {
    // Basic A4 layout vs 80mm Thermal layout
    const doc = isThermal 
      ? new jsPDF({ format: [80, 200], unit: 'mm' })
      : new jsPDF();
    
    const margin = isThermal ? 5 : 15;
    let yPos = margin;

    // Header
    doc.setFontSize(isThermal ? 12 : 20);
    doc.setFont('helvetica', 'bold');
    doc.text('GARMENTS ERP', isThermal ? 40 : 105, yPos, { align: 'center' });
    
    yPos += isThermal ? 6 : 10;
    doc.setFontSize(isThermal ? 8 : 12);
    doc.setFont('helvetica', 'normal');
    doc.text('Tax Invoice', isThermal ? 40 : 105, yPos, { align: 'center' });

    yPos += isThermal ? 8 : 15;
    
    // Invoice Details
    doc.setFontSize(isThermal ? 8 : 10);
    doc.text(`Invoice No: ${invoice.invoiceNumber}`, margin, yPos);
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, isThermal ? 80 - margin : 210 - margin, yPos, { align: 'right' });

    yPos += isThermal ? 8 : 10;

    // Items Table
    const tableHeaders = isThermal 
      ? [['Item', 'Qty', 'Total']] 
      : [['Item', 'Price', 'Qty', 'Total']];

    const tableData = (invoice.items || []).map(item => {
      const name = item.Product?.productName || 'Unknown';
      if (isThermal) {
        return [name.substring(0, 10), item.quantity, item.total];
      }
      return [name, formatCurrency(item.unitPrice), item.quantity, formatCurrency(item.total)];
    });

    autoTable(doc, {
      startY: yPos,
      head: tableHeaders,
      body: tableData,
      theme: 'grid',
      styles: { fontSize: isThermal ? 7 : 10, cellPadding: 2 },
      margin: { left: margin, right: margin }
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Totals
    doc.setFont('helvetica', 'bold');
    doc.text(`Tax: ${formatCurrency(invoice.taxAmount)}`, isThermal ? 80 - margin : 210 - margin, yPos, { align: 'right' });
    yPos += 6;
    doc.setFontSize(isThermal ? 10 : 14);
    doc.text(`Grand Total: ${formatCurrency(invoice.totalAmount)}`, isThermal ? 80 - margin : 210 - margin, yPos, { align: 'right' });

    // Footer
    yPos += 15;
    doc.setFontSize(isThermal ? 7 : 10);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for your business!', isThermal ? 40 : 105, yPos, { align: 'center' });

    if (isThermal) {
      // Auto print dialogue for thermal
      doc.autoPrint();
      window.open(doc.output('bloburl'), '_blank');
    } else {
      doc.save(`Invoice_${invoice.invoiceNumber}.pdf`);
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Invoices & Receipts</h1>
          <p className="text-sm text-gray-500">Manage all customer and supplier billing records.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[calc(100vh-200px)]">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" placeholder="Search invoices..." 
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex justify-center items-center h-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
                  <th className="p-4">Invoice No</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center font-medium text-gray-900">
                        <FileText className="w-4 h-4 mr-2 text-indigo-500" />
                        {invoice.invoiceNumber}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${invoice.type === 'CUSTOMER' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                        {invoice.type}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{new Date(invoice.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right font-bold text-gray-900">{formatCurrency(invoice.totalAmount)}</td>
                    <td className="p-4 flex justify-center gap-2">
                      <button 
                        onClick={() => generatePDF(invoice, false)}
                        className="flex items-center text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                      >
                        <Download className="w-3 h-3 mr-1" /> A4 PDF
                      </button>
                      <button 
                        onClick={() => generatePDF(invoice, true)}
                        className="flex items-center text-xs px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-primary rounded-lg transition-colors"
                      >
                        <Printer className="w-3 h-3 mr-1" /> Thermal
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">No invoices found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Invoices;
