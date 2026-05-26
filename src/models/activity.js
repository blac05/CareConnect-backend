const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["booking", "payment", "subscription", "review", "system"], required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    status: { type: String, enum: ["completed", "in_progress", "scheduled", "cancelled", "pending"], default: "pending" },
    amount: { type: Number },
    isFree: { type: Boolean, default: false },
    icon: { type: String, default: "📋" },
    gradient: { type: String, default: "linear-gradient(135deg,#6C63FF,#9B8FFF)" },
    relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);