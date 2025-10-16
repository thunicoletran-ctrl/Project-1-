const { validationResult } = require('express-validator');
const db = require('../config/database');

// Log search attempts for audit purposes
const logSearch = async (invoiceNumber, ipAddress, userAgent) => {
  try {
    await db.query(
      'INSERT INTO audit_logs (invoice_number, action, ip_address, user_agent) VALUES ($1, $2, $3, $4)',
      [invoiceNumber, 'search', ipAddress, userAgent]
    );
  } catch (err) {
    console.error('Error logging search:', err);
  }
};

// Search invoice by invoice number (POST)
const searchInvoice = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      errors: errors.array() 
    });
  }

  const { invoiceNumber } = req.body;
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('user-agent');

  try {
    // Log the search attempt
    await logSearch(invoiceNumber, ipAddress, userAgent);

    // Query the database
    const result = await db.query(
      `SELECT 
        invoice_number,
        company_name,
        bank_name,
        bank_account_number,
        bank_account_holder,
        swift_code,
        currency,
        amount,
        invoice_date,
        due_date,
        status
      FROM invoices 
      WHERE invoice_number = $1 AND status = 'active'`,
      [invoiceNumber.toUpperCase()]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found. Please verify the invoice number and try again.'
      });
    }

    const invoice = result.rows[0];

    res.json({
      success: true,
      data: {
        invoiceNumber: invoice.invoice_number,
        companyName: invoice.company_name,
        bankName: invoice.bank_name,
        bankAccountNumber: invoice.bank_account_number,
        bankAccountHolder: invoice.bank_account_holder,
        swiftCode: invoice.swift_code,
        currency: invoice.currency,
        amount: invoice.amount,
        invoiceDate: invoice.invoice_date,
        dueDate: invoice.due_date
      }
    });
  } catch (err) {
    console.error('Error searching invoice:', err);
    res.status(500).json({
      success: false,
      message: 'An error occurred while searching for the invoice. Please try again later.'
    });
  }
};

// Get invoice by invoice number (GET)
const getInvoice = async (req, res) => {
  const { invoiceNumber } = req.params;
  
  if (!invoiceNumber || invoiceNumber.length < 3) {
    return res.status(400).json({
      success: false,
      message: 'Invalid invoice number'
    });
  }

  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('user-agent');

  try {
    await logSearch(invoiceNumber, ipAddress, userAgent);

    const result = await db.query(
      `SELECT 
        invoice_number,
        company_name,
        bank_name,
        bank_account_number,
        bank_account_holder,
        swift_code,
        currency,
        amount,
        invoice_date,
        due_date,
        status
      FROM invoices 
      WHERE invoice_number = $1 AND status = 'active'`,
      [invoiceNumber.toUpperCase()]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    const invoice = result.rows[0];

    res.json({
      success: true,
      data: {
        invoiceNumber: invoice.invoice_number,
        companyName: invoice.company_name,
        bankName: invoice.bank_name,
        bankAccountNumber: invoice.bank_account_number,
        bankAccountHolder: invoice.bank_account_holder,
        swiftCode: invoice.swift_code,
        currency: invoice.currency,
        amount: invoice.amount,
        invoiceDate: invoice.invoice_date,
        dueDate: invoice.due_date
      }
    });
  } catch (err) {
    console.error('Error getting invoice:', err);
    res.status(500).json({
      success: false,
      message: 'An error occurred while retrieving the invoice'
    });
  }
};

module.exports = {
  searchInvoice,
  getInvoice
};
