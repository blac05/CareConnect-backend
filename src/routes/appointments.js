const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/upcoming', protect, ctrl.getUpcoming);
router.post('/', protect, ctrl.bookAppointment);
router.get('/', protect, ctrl.getAppointments);
router.get('/:id', protect, ctrl.getAppointment);
router.put('/:id', protect, ctrl.updateAppointment);
router.delete('/:id', protect, ctrl.cancelAppointment);

module.exports = router;