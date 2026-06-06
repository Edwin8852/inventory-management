const invoiceService = require('./invoice.service');
const { sendResponse } = require('../../shared/utils/responseHandler');

const getInvoices = async (req, res, next) => {
  try {
    const { type } = req.query; // optional filter
    const invoices = await invoiceService.getInvoices(type);
    return sendResponse(res, 200, true, 'Invoices retrieved successfully', invoices);
  } catch (error) {
    next(error);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoiceById(req.params.id);
    return sendResponse(res, 200, true, 'Invoice retrieved successfully', invoice);
  } catch (error) {
    if (error.message === 'Invoice not found') return sendResponse(res, 404, false, error.message);
    next(error);
  }
};

const triggerInvoiceGeneration = async (req, res, next) => {
  try {
    const { type, referenceId } = req.body;
    let invoice;
    if (type === 'CUSTOMER') {
      invoice = await invoiceService.generateCustomerInvoice(referenceId);
    } else if (type === 'SUPPLIER') {
      invoice = await invoiceService.generateSupplierInvoice(referenceId);
    }
    return sendResponse(res, 201, true, 'Invoice generation triggered', invoice);
  } catch (error) {
    if (['Order not found', 'Purchase Order not found'].includes(error.message)) {
      return sendResponse(res, 404, false, error.message);
    }
    next(error);
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  triggerInvoiceGeneration,
};
