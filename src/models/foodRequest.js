const mongoose = require('mongoose');

const FoodRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestType: {
    type: String,
    enum: ['grocery', 'meal', 'emergency', 'baby-food', 'dietary-specific'],
    required: true
  },
  items: [{
    name: String,
    quantity: String,
    notes: String
  }],
  dietaryRestrictions: [String],
  householdSize: { type: Number, required: true, min: 1 },
  urgency: { type: String, enum: ['low', 'medium', 'high', 'emergency'], default: 'medium' },
  status: {
    type: String,
    enum: ['pending', 'approved', 'preparing', 'in-transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  deliveryAddress: {
    street: String, city: String, state: String, zip: String
  },
  deliveryDate: Date,
  deliveryNotes: String,
  assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  trackingSteps: [{
    status: String,
    timestamp: Date,
    notes: String
  }],
  notes: String,
  isRecurring: { type: Boolean, default: false },
  recurringInterval: String // 'weekly', 'biweekly', 'monthly'
}, { timestamps: true });

module.exports = mongoose.model('FoodRequest', FoodRequestSchema);