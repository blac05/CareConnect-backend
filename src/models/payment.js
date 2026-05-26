const mongoose = require("mongoose");

const paymentMethodSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["visa", "mastercard", "amex", "apple_pay", "google_pay", "crypto", "CashApp", "Zelle", "Paypal"], required: true },
    label: { type: String, required: true },
    last4: { type: String },
    expiry: { type: String },
    isPrimary: { type: Boolean, default: false },
    isConnected: { type: Boolean, default: true },
    cryptoAddresses: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("PaymentMethod", paymentMethodSchema);