const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', ctrl.getDashboardStats);
router.put('/users/:id/role', ctrl.updateUserRole);
router.put('/users/:id/toggle-active', ctrl.toggleUserActive);
router.post('/notifications/broadcast', ctrl.broadcastNotification);
router.get('/reports', ctrl.getReports);

module.exports = router;