const express = require('express');
const router = express.Router();
// const BloodDonation = require('../models/BloodDonation');
const BloodStock = require("../models/BloodStock");
const { verifyToken, verifyRole } = require("../middleware/auth");
const BloodGroupSummary = require('../models/BloodGroupSummary');

// Add donation
// router.post('/', verifyToken, verifyRole(["donor"]), async (req, res) => {
//   try {
//     const donation = new BloodDonation(req.body);
//     await donation.save();
//     res.status(201).json(donation);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// Get all donations
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { bloodGroup, status } = req.query;
    const filter = {};
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (status) filter.status = status;

    const total = await BloodStock.countDocuments(filter);
    const donations = await BloodStock.find(filter).skip((page - 1) * limit)
    .limit(limit);
    res.status(200).json({
      donations,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
  });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update status
router.put('/:id/status', async (req, res) => {
  try {
    const donation = await BloodStock.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    const previousStatus = donation.status; // Store the previous status
    const bloodGroup = donation.bloodGroup; // Get the blood group
    const units = donation.units; // Get the number of units

    // Update the donation status
    donation.status = req.body.status;
    await donation.save();

    // Update the BloodGroupSummary collection
    if (req.body.status === 'used' || req.body.status === 'expired') {
      // Decrement the units for the blood group
      await BloodGroupSummary.updateOne(
        { bloodGroup: bloodGroup },
        { $inc: { totalUnits: -units } },
        { upsert: true } // Create the document if it doesn't exist
      );
    }

    // If the previous status was 'used' or 'expired', and now it's being changed,
    // we need to increment the count back if it was previously decremented.
    if (previousStatus === 'used' || previousStatus === 'expired') {
      await BloodGroupSummary.updateOne(
        { bloodGroup: bloodGroup },
        { $inc: { totalUnits: units } },
        { upsert: true } // Create the document if it doesn't exist
      );
    }

    res.json(donation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete donation
router.delete('/:id', async (req, res) => {
  try {
    const donation = await BloodStock.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }
    const bloodGroup = donation.bloodGroup; // Get the blood group
    const units = donation.units; // Get the number of units
    // Delete the donation
    await BloodStock.findByIdAndDelete(req.params.id);
    // Decrement the units for the blood group in the summary collection
    await BloodGroupSummary.updateOne(
      { bloodGroup: bloodGroup },
      { $inc: { totalUnits: -units } },
      { upsert: true } // Create the document if it doesn't exist
    );
    res.json({ message: 'Donation deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

