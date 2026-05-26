const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  medications: [{
    name: { type: String, required: true },
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String,
    refills: { type: Number, default: 0 }
  }],
  diagnosis: String,
  notes: String,
  validUntil: Date,
  isActive: { type: Boolean, default: true },
  refillRequested: { type: Boolean, default: false },
  refillApproved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);