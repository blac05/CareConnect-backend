const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('doctor'), ctrl.createPrescription);
router.get('/', protect, ctrl.getMyPrescriptions);
router.get('/:id', protect, ctrl.getPrescription);
router.put('/:id', protect, authorize('doctor', 'admin'), ctrl.updatePrescription);

module.exports = router;