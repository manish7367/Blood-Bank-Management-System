const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  // time: {
  //   type: String,
  //   required: true,
  // },
  timeSlot: {
    type: String,
    enum: [
      '09:00–11:00 AM', '11:00–01:00 PM', '02:00–04:00 PM', '04:00–06:00 PM'
    ],
    required: true,
  },
  lastDonationDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Appointment', appointmentSchema);
