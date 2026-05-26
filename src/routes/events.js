const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', ctrl.getEvents);
router.post('/', protect, authorize('admin', 'support'), ctrl.createEvent);
router.get('/:id', ctrl.getEvent);
router.put('/:id', protect, authorize('admin', 'support'), ctrl.updateEvent);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteEvent);
router.post('/:id/register', protect, ctrl.registerForEvent);

module.exports = router;