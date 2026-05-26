const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/', protect, ctrl.sendMessage);
router.get('/', protect, ctrl.getConversations);
router.get('/:userId', protect, ctrl.getConversation);
router.delete('/:id', protect, ctrl.deleteMessage);

module.exports = router;