const express = require('express');
const router = express.Router();
const petController = require('../controllers/petController');
const { requireAuth } = require('../middleware/auth');

// All pet routes require authentication
router.use(requireAuth);

router.get('/', petController.getPet);
router.post('/create', petController.createPet);
router.post('/feed', petController.feedPet);
router.post('/play', petController.playWithPet);
router.post('/update', petController.updatePetFromPortfolio);

module.exports = router;
