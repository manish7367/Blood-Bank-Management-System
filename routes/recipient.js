const express = require("express");
const router = express.Router();
const { verifyToken, verifyRole } = require("../middleware/auth");
const BloodRequestRecipient = require("../models/BloodRequestRecipient");

// Recipient Dashboard
router.get("/dashboard", verifyToken, verifyRole(["recipient"]), (req, res) => {
  res.json({ message: "Welcome to the Recipient Dashboard" });
});


router.get('/blood-requests',verifyToken,verifyRole(["recipient"]),async(req,res)=>{
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { fromDate, bloodGroup, status } = req.query;

    const filter = {};

    filter.recipientId = req.user.id;

    if (fromDate) {
      filter.requiredDate= fromDate;
    }
    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }
    if (status) {
      filter.status = status;
    }

    const total = await BloodRequestRecipient.countDocuments(filter);
    const data = await BloodRequestRecipient.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ requestedAt: -1 });
    res.json({
      data,
      totalPages: Math.max(1,Math.ceil(total / limit)),
      currentPage: page,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

router.delete("/cancel-request/:id", async (req, res) => {
  try {
    const deleted = await BloodRequestRecipient.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Request not found" });

    res.status(200).json({ message: "Request deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting request" });
  }
});

router.get("/requests/:id",async(req,res)=>{
  try {
    const requestToBeUpdated = await BloodRequestRecipient.findOne({_id: req.params.id});
    res.status(200).json(requestToBeUpdated);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error getting request" });
  }
});

router.put("/requests/:id",async(req,res)=>{
  try {
    const {bloodGroup, units, requiredDate, purpose} = req.body;
    const updateData = {
      units,
      bloodGroup,
      requiredDate,
      purpose
    }
    const updated = await BloodRequestRecipient.findByIdAndUpdate(
          req.params.id,
          { $set: updateData },
          { new: true }
        );
    res.status(200).json(updated);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating request" });
  }
});

module.exports = router;