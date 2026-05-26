const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['support-group', 'workshop', 'webinar', 'community', 'health-fair', 'fundraiser', 'other'],
    required: true
  },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  location: {
    type: { type: String, enum: ['online', 'in-person', 'hybrid'], default: 'online' },
    address: String,
    city: String,
    meetingLink: String
  },
  maxAttendees: Number,
  attendees: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
    attended: { type: Boolean, default: false }
  }],
  tags: [String],
  image: String,
  isPublished: { type: Boolean, default: true },
  isFree: { type: Boolean, default: true },
  price: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);