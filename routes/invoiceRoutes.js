const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const invoiceController = require('../controllers/invoiceController');

// Validation middleware
const validateInvoiceNumber = [
  body('invoiceNumber')
    .trim()
    .notEmpty()
    .withMessage('Invoice number is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Invoice number must be between 3 and 100 characters')
    .matches(/^[A-Z0-9\-]+$/i)
    .withMessage('Invoice number can only contain letters, numbers, and hyphens')
];

// Search invoice by invoice number
router.post('/search', validateInvoiceNumber, invoiceController.searchInvoice);

// Get invoice by invoice number (GET method for direct access)
router.get('/:invoiceNumber', invoiceController.getInvoice);

module.exports = router;
