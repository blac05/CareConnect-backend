const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['income', 'expense', 'saving', 'transfer'], required: true },
  category: {
    type: String,
    enum: ['healthcare', 'food', 'housing', 'transport', 'education', 'utilities', 'entertainment', 'other'],
    required: true
  },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
  isRecurring: { type: Boolean, default: false },
  recurringInterval: String,
  tags: [String],
  receipt: String // URL
}, { timestamps: true });

TransactionSchema.index({ user: 1, date: -1 });

// Bill reminder model (embedded in transaction or separate)
const BillReminderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  category: String,
  isRecurring: { type: Boolean, default: true },
  recurringInterval: { type: String, enum: ['weekly','monthly','quarterly','yearly'], default: 'monthly' },
  isPaid: { type: Boolean, default: false },
  paidAt: Date,
  reminderDaysBefore: { type: Number, default: 3 },
  notes: String
}, { timestamps: true });

module.exports = {
  Transaction: mongoose.model('Transaction', TransactionSchema),
  BillReminder: mongoose.model('BillReminder', BillReminderSchema)
};