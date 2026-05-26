const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    serviceName: { type: String, required: true },
    serviceCategory: { type: String, required: true },
    status: { type: String, enum: ["pending", "confirmed", "in_progress", "completed", "cancelled", "scheduled"], default: "pending" },
    scheduledAt: { type: Date, required: true },
    completedAt: { type: Date },
    amount: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    paymentStatus: { type: String, enum: ["pending", "paid", "refunded", "free"], default: "pending" },
    notes: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String },
    provider: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);