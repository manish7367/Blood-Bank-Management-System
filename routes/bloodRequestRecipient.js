const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const BloodRequest = require("../models/BloodRequestRecipient");
const { verifyToken, verifyRole } = require("../middleware/auth");

router.get("/analytics",verifyToken,verifyRole(["recipient"]),async (req,res)=>{
  try {
      const totalRequests = await BloodRequest.countDocuments({recipientId: req.user.id});
      const totalPendingRequests = await BloodRequest.countDocuments({ recipientId: req.user.id, status: "pending" });
      const totalApprovedRequests = await BloodRequest.countDocuments({ recipientId: req.user.id, status: "approved" });
      const totalRejectedRequests = await BloodRequest.countDocuments({ recipientId: req.user.id, status: "rejected" });
      const mostRequestedBloodTypes = await BloodRequest.aggregate([
              { $match: { recipientId: new mongoose.Types.ObjectId(req.user.id) } },
              {
                $group: {
               _id: "$bloodGroup",
               units: { $sum: "$units" } 
              }
              },
              {
              $sort: { units: -1 }
              },
              ]);
  
      const requestStats = await BloodRequest.find({recipientId: req.user.id});
      
      res.json({
        totalRequests,
        totalPendingRequests,
        totalApprovedRequests,
        totalRejectedRequests,
        mostRequestedBloodTypes,
        requestStats
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
})

router.post("/", verifyToken, verifyRole(["recipient"]), async (req, res) => {
  const { bloodGroup, units, requiredDate, purpose } = req.body;

  if (!bloodGroup || !units || !requiredDate) {
    return res.status(400).json({ message: "Required fields missing." });
  }

  if (Number(units) <= 0) {
    return res.status(400).json({ message: "Units must be greater than 0." });
  }

  const request = new BloodRequest({
    recipientId: req.user.id,
    bloodGroup,
    units: Number.parseInt(units),
    requiredDate,
    purpose,
  });

  try {
    await request.save();
    res.status(201).json({ message: "Request saved successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

// routes/bloodRequest.js

router.get("/recipient/:recipientId", async (req, res) => {
  try {
    const { page = 1, limit = 5, from, to } = req.query;
    const filter = { recipientId: req.params.recipientId };

    if (from && to) {
      filter.requiredDate = {
        $gte: new Date(from),
        $lte: new Date(to),
      };
    }

    const requests = await BloodRequest.find(filter)
      .sort({ requestedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await BloodRequest.countDocuments(filter);

    res.json({ requests, total });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// Cancel a pending request
router.delete("/:id", async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request || request.status !== "pending") {
      return res.status(400).json({ message: "Only pending requests can be cancelled." });
    }

    await BloodRequest.findByIdAndDelete(req.params.id);
    res.json({ message: "Request cancelled." });
  } catch (err) {
    res.status(500).json({ message: "Error cancelling request." });
  }
});

// Edit a pending request
router.put("/:id", async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request || request.status !== "pending") {
      return res.status(400).json({ message: "Only pending requests can be edited." });
    }

    const updated = await BloodRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating request." });
  }
});


module.exports = router;
