const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['appointment', 'prescription', 'message', 'food', 'course', 'financial', 'system', 'reminder'],
    default: 'system'
  },
  isRead: { type: Boolean, default: false },
  readAt: Date,
  link: String, // frontend route to navigate to
  data: mongoose.Schema.Types.Mixed // extra payload
}, { timestamps: true });

NotificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);