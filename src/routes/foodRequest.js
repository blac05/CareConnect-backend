const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/foodRequestController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, ctrl.createRequest);
router.get('/my-requests', protect, ctrl.getMyRequests);
router.get('/', protect, authorize('admin', 'support'), ctrl.getAllRequests);
router.get('/:id', protect, ctrl.getRequest);
router.put('/:id', protect, authorize('admin', 'support'), ctrl.updateRequest);

module.exports = router;