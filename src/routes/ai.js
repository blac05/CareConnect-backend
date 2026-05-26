const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.get('/recommendations', protect, ctrl.getRecommendations);
router.get('/reminders', protect, ctrl.getReminders);

module.exports = router;