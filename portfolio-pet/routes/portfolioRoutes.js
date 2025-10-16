const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolioController');
const { requireAuth } = require('../middleware/auth');

// All portfolio routes require authentication
router.use(requireAuth);

router.get('/', portfolioController.getPortfolio);
router.post('/update', portfolioController.updatePortfolio);
router.get('/history', portfolioController.getPortfolioHistory);
router.post('/simulate', portfolioController.simulatePortfolio);

module.exports = router;
