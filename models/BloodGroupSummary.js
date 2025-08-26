const mongoose = require('mongoose');
const BloodGroupSummarySchema = new mongoose.Schema({
  bloodGroup: { type: String, required: true, enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
  totalUnits: { type: Number, default: 0 },
});
const BloodGroupSummary = mongoose.model('BloodGroupSummary', BloodGroupSummarySchema);
module.exports = BloodGroupSummary;