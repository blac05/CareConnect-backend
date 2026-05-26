const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.get('/summary', protect, ctrl.getFinancialSummary);
router.post('/', protect, ctrl.createTransaction);
router.get('/', protect, ctrl.getTransactions);
router.delete('/:id', protect, ctrl.deleteTransaction);

// Bill reminders
router.post('/bills', protect, ctrl.createBillReminder);
router.get('/bills', protect, ctrl.getBillReminders);
router.put('/bills/:id', protect, ctrl.updateBillReminder);
router.delete('/bills/:id', protect, ctrl.deleteBillReminder);

module.exports = router;