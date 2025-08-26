const mongoose = require("mongoose");

const BloodStockSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
    default: null, // null for walk-in donors
  },
  mode: {
    type: String,
    enum: ['app', 'walk-in'],
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
  },
  units: {
    type: Number,
    default: 0,
    required: true,
  },
  donorName: {
    type: String,
    required: true,
  },
  dateCollected: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["available", "used", "expired"],
    default: "available",
  },
  email: { 
    type: String, 
    required: true,
    unique: true },
}, { timestamps: true });

module.exports = mongoose.model("BloodStock", BloodStockSchema);