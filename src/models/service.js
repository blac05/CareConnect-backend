const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ["health", "food", "banking", "skills", "personal", "community", ""] },
    description: { type: String, required: true },
    icon: { type: String, default: "🛠" },
    color: { type: String, default: "#6C63FF" },
    gradient: { type: String, default: "linear-gradient(135deg,#6C63FF,#9B8FFF)" },
    price: { type: Number, default: 0 },
    priceLabel: { type: String, default: "per session" },
    isFree: { type: Boolean, default: false },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    availability: { type: String, enum: ["24/7", "weekdays", "weekends", "by_appointment"], default: "by_appointment" },
    isActive: { type: Boolean, default: true },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);