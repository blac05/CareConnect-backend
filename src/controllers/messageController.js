const Message = require('../models/Message');
const { asyncHandler } = require('../middleware/helpers');

// Generate a consistent conversation ID from two user IDs
const getConversationId = (id1, id2) => [id1.toString(), id2.toString()].sort().join('_');

// @desc    Send a message
// @route   POST /api/messages
exports.sendMessage = asyncHandler(async (req, res) => {
  const { recipientId, content, type = 'text', fileUrl } = req.body;
  const conversationId = getConversationId(req.user._id, recipientId);
  const message = await Message.create({
    sender: req.user._id,
    recipient: recipientId,
    conversationId,
    content,
    type,
    fileUrl
  });
  const populated = await message.populate('sender', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

// @desc    Get conversation messages
// @route   GET /api/messages/:userId
exports.getConversation = asyncHandler(async (req, res) => {
  const conversationId = getConversationId(req.user._id, req.params.userId);
  const { page = 1, limit = 50 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const messages = await Message.find({ conversationId, isDeleted: false })
    .populate('sender', 'name avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(parseInt(limit));

  // Mark as read
  await Message.updateMany(
    { conversationId, recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  res.json({ success: true, data: messages.reverse() });
});

// @desc    Get all conversations (inbox)
// @route   GET /api/messages
exports.getConversations = asyncHandler(async (req, res) => {
  // Get latest message from each conversation involving this user
  const conversations = await Message.aggregate([
    { $match: {
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
      isDeleted: false
    }},
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$conversationId', lastMessage: { $first: '$$ROOT' } } },
    { $replaceRoot: { newRoot: '$lastMessage' } },
    { $sort: { createdAt: -1 } }
  ]);

  const populated = await Message.populate(conversations, [
    { path: 'sender', select: 'name avatar role' },
    { path: 'recipient', select: 'name avatar role' }
  ]);

  res.json({ success: true, data: populated });
});

// @desc    Delete message
// @route   DELETE /api/messages/:id
exports.deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, sender: req.user._id },
    { isDeleted: true },
    { new: true }
  );
  res.json({ success: true, message: 'Message deleted' });
});