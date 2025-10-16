const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const { requireAuth } = require('../middleware/auth');

// All achievement routes require authentication
router.use(requireAuth);

router.get('/', achievementController.getAchievements);
router.get('/unlocked', achievementController.getUserAchievements);

module.exports = router;
