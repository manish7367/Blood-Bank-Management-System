const express = require("express");
const router = express.Router();
const BloodRequest = require("../models/BloodRequest");
const BloodRequestRecipient = require("../models/BloodRequestRecipient");
const User = require("../models/User");

// GET /api/blood-requests?page=1&limit=10
router.get("/", async (req, res) => {

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { search = "", bloodGroup, status } = req.query;

    // Build user search regex if search query provided
    const searchRegex = search ? new RegExp(search, "i") : null;

    // Build queries for both collections
    const bloodRequestQuery = {};
    const bloodRequestRecipientQuery = {};

    if (bloodGroup) {
      bloodRequestQuery.bloodGroup = bloodGroup;
      bloodRequestRecipientQuery.bloodGroup = bloodGroup;
    }

    if (status) {
      bloodRequestQuery.status = status;
      bloodRequestRecipientQuery.status = status;
    }

    // Fetch data from BloodRequest (hospital requests)
    // We will lookup hospital name from User (hospitalId) and recipient name if exists
    let hospitalRequests = await BloodRequest.find(bloodRequestQuery).lean();

    // Fetch data from BloodRequestRecipient (recipient requests)
    // We lookup recipient name from User (recipientId) and hospital name if exists
    let recipientRequests = await BloodRequestRecipient.find(bloodRequestRecipientQuery).lean();

    // Combine both sets
    let combinedRequests = [];

    // Collect all userIds to fetch user names in one batch for optimization
    const userIdsSet = new Set();

    // Add hospital requests, collect userIds
    hospitalRequests.forEach(req => {
      if (req.hospitalId) userIdsSet.add(req.hospitalId.toString());
      // if (req.recipientId) userIdsSet.add(req.recipientId.toString());
    });

    // Add recipient requests, collect userIds
    recipientRequests.forEach(req => {
      if (req.recipientId) userIdsSet.add(req.recipientId.toString());
      // if (req.hospitalId) userIdsSet.add(req.hospitalId.toString());
    });

    const userIds = Array.from(userIdsSet);

    // Fetch users in bulk
    const users = await User.find({ _id: { $in: userIds } }).lean();

    // Map userId to fullName for quick lookup
    const userMap = {};
    users.forEach(u => {
      if(u.role==="hospital"){
        userMap[u._id.toString()] = u.hospitalName;
      } else{
        userMap[u._id.toString()] = u.fullName;
      }  
    });

    // Add user names to hospitalRequests
    hospitalRequests = hospitalRequests.map(req => ({
      ...req,
      name: req.hospitalId ? userMap[req.hospitalId.toString()] : null,
      // recipientName: req.recipientId ? userMap[req.recipientId.toString()] || "Unknown Recipient" : null,
      // requestType: "hospital", // mark type for frontend use if needed
    }));

    // Add user names to recipientRequests
    recipientRequests = recipientRequests.map(req => ({
      ...req,
      name: req.recipientId ? userMap[req.recipientId.toString()] || "Unknown Recipient" : null,
      // hospitalName: req.hospitalId ? userMap[req.hospitalId.toString()] || "Unknown Hospital" : null,
      // requestType: "recipient",
    }));

    combinedRequests = [...hospitalRequests, ...recipientRequests];

    // If search is specified, filter combinedRequests for recipientName or hospitalName fuzzy match
    if (searchRegex) {
      combinedRequests = combinedRequests.filter(item => 
        (item.hospitalName && searchRegex.test(item.hospitalName)) || 
        (item.recipientName && searchRegex.test(item.recipientName))
      );
    }

    // Sort combined requests by date descending (newest first)
    combinedRequests.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Pagination in memory
    const total = combinedRequests.length;
    console.log(total)
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const paginatedRequests = combinedRequests.slice((page - 1) * limit, page * limit);

    res.json({
      data: paginatedRequests,
      totalPages,
      currentPage: page,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }










  // try {
  //   const page = parseInt(req.query.page) || 1;
  //   const limit = parseInt(req.query.limit) || 10;
  //   const skip = (page - 1) * limit;

  //   const { search = "", bloodGroup, status } = req.query;

  //   const query = {};

  //   // Case-insensitive partial search on name and hospital
  //   if (search) {
  //     query.$or = [
  //       { name: { $regex: search, $options: "i" } },
  //       { hospital: { $regex: search, $options: "i" } },
  //     ];
  //   }

  //   if (bloodGroup) {
  //     query.bloodGroup = bloodGroup;
  //   }

  //   if (status) {
  //     query.status = status;
  //   }

  //   const total = await BloodRequest.countDocuments(query);
  //   const data = await BloodRequest.find(query)
  //     .skip(skip)
  //     .limit(limit)
  //     .sort({ date: -1 });

  //   res.json({
  //     data,
  //     totalPages: Math.max(1,Math.ceil(total / limit)),
  //     currentPage: page,
  //   });
  // } catch (err) {
  //   res.status(500).json({ message: "Server Error", error: err.message });
  // }
});


// PATCH /api/blood-requests/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, type } = req.body;
    let Model;
  if (type === "recipient") {
    Model = BloodRequestRecipient;
  } else if (type === "hospital") {
    Model = BloodRequest;
  } else {
    return res.status(400).json({ error: "Invalid type" });
  }
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updated = await Model.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

module.exports = router;





  



