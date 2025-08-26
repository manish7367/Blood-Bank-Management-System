const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  // Common fields
  fullName: { type: String},
  username: { type: String, required: true, unique: true }, // used for login
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["admin", "hospital", "donor", "recipient"],
    required: true,
  },

  // Admin and others
  email: { 
    type: String, 
    required: true,
    unique: true },

  // Hospital-specific
  hospitalName: { type: String },
  registrationNumber: { type: String },
  hospitalType: { type: String, enum: ["Government", "Private", "NGO"] },
  address: { type: String },
  phoneNumber: { type: String },

  // Donor-specific
  dob: { type: Date },
  gender: { type: String, enum: ["Male", "Female", "Other"] },
  bloodGroup: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  },
  hasDonatedBefore: { type: String, enum: ["Yes", "No"] },
  medicalCondition: { type: String, enum: ["Yes", "No"] },
  conditionDetails: { type: String },


}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
