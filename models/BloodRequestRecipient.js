const mongoose = require("mongoose");

const bloodRequestSchemaRecipient = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  bloodGroup: { type: String, required: true },
  units: { type: Number, required: true },
  requiredDate: { type: Date, required: true },
  purpose: { type: String },
  status: { type: String, default: "pending",enum: ["pending", "approved", "rejected"] },
  requestedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("BloodRequestRecipient", bloodRequestSchemaRecipient);
