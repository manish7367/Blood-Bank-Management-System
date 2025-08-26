const express = require("express");
const router = express.Router();
const BloodRequestHospital = require("../models/BloodRequest");
const { verifyToken, verifyRole } = require("../middleware/auth");
const BloodGroupSummary = require("../models/BloodGroupSummary");
const BloodRequest = require("../models/BloodRequest");
const mongoose = require("mongoose");

// Hospital Dashboard - Protected
router.get("/dashboard", verifyToken, verifyRole(["hospital"]), async (req, res) => {
  try {
      const pendingRequests = await BloodRequest.countDocuments({hospitalId: req.user.id, status: "pending"});
      const approvedRequests = await BloodRequest.countDocuments({hospitalId: req.user.id, status: "approved"});
      const rejectedRequests = await BloodRequest.countDocuments({hospitalId: req.user.id, status: "rejected"});
      const mostRequestedBloodTypes = await BloodRequest.aggregate([
        { $match: { hospitalId: new mongoose.Types.ObjectId(req.user.id) } },
        {
          $group: {
         _id: "$bloodGroup",
         units: { $sum: "$units" } 
        }
        },
        {
        $sort: { units: -1 }
        },
        {
         $limit: 4
        }]);
  
      const approvedRequestStats = await BloodRequest.find({hospitalId: req.user.id, status: "approved"});
  
      res.json({
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        mostRequestedBloodTypes,
        approvedRequestStats
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
});


// Get inventory from blood bank
router.get("/inventory", async (req, res) => {
  try {
    const inventory = await BloodGroupSummary.find({});
    res.json(inventory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/requests',verifyToken,verifyRole(['hospital']),async (req,res)=>{
  
    const { bloodGroup, quantity, requiredDate } = req.body;
    // console.log(requiredDate,bloodGroup,quantity );
    
      if (!bloodGroup || !quantity || !requiredDate) {
        return res.status(400).json({ message: "Required fields missing." });
      }
    
      if (Number(quantity) <= 0) {
        return res.status(400).json({ message: "Units must be greater than 0." });
      }
    
      const request = new BloodRequestHospital({
        hospitalId: req.user.id,
        bloodGroup,
        units: Number.parseInt(quantity),
        requiredDate,
      });

      try {
        await request.save();
        res.status(201).json({ message: "Request saved successfully." });
      } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error." });
      }
 
});

router.get('/blood-requests',verifyToken,verifyRole(["hospital"]),async(req,res)=>{
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { fromDate, bloodGroup, status } = req.query;

    const filter = {};

    filter.hospitalId = req.user.id;

    if (fromDate) {
      filter.requiredDate= fromDate;
    }
    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }
    if (status) {
      filter.status = status;
    }

    const total = await BloodRequest.countDocuments(filter);
    const data = await BloodRequest.find(filter)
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
    const deleted = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Request not found" });

    res.status(200).json({ message: "Request deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting request" });
  }
});

router.get("/requests/:id",async(req,res)=>{
  try {
    const requestToBeUpdated = await BloodRequest.findOne({_id: req.params.id});
    console.log(requestToBeUpdated)
    res.status(200).json(requestToBeUpdated);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error getting request" });
  }
});

router.put("/requests/:id",async(req,res)=>{
  try {
    const {bloodGroup, quantity, requiredDate} = req.body;
    const updateData = {
      units: quantity,
      bloodGroup,
      requiredDate
    }
    const updated = await BloodRequest.findByIdAndUpdate(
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