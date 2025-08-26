const express = require("express");
const router = express.Router();
const User = require("../models/User");
const BloodStock = require("../models/BloodStock");
const { verifyToken, verifyRole } = require("../middleware/auth");
const BloodRequestRecipient = require("../models/BloodRequestRecipient");
const BloodRequestHospital = require("../models/BloodRequest");
const BloodGroupSummary = require('../models/BloodGroupSummary');
const Appointment = require("../models/Appointment");

// Admin Dashboard - Protected
// router.get("/dashboard", verifyToken, verifyRole(["admin"]), async (req, res) => {
//   res.json({ message: "Welcome to the Admin Dashboard" });
// });

// Get all users (for management)
// router.get("/users", verifyToken, verifyRole(["admin"]), async (req, res) => {
//   try {
//     const users = await User.find();
//     res.json(users);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// Admin Analytics Endpoint
router.get("/analytics", verifyToken, verifyRole(["admin"]), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDonors = await User.countDocuments({ role: "donor" });
    const totalHospitals = await User.countDocuments({ role: "hospital" });
    const totalRecipients = await User.countDocuments({ role: "recipient" });

    const totalDonations = await BloodStock.countDocuments();
    const recipientRequests = await BloodRequestRecipient.countDocuments();
    const hospitalRequests = await BloodRequestHospital.countDocuments();
    const totalRequests = recipientRequests+hospitalRequests;

    const totalBloodUnits = await BloodGroupSummary.find({});

    res.json({
      totalUsers,
      totalDonors,
      totalHospitals,
      totalRecipients,
      totalDonations,
      totalRequests,
      bloodInventorySummary: totalBloodUnits,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/hospitals", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const query ={
    role: 'hospital',
    $and: [
    search
      ? { name: { $regex: search, $options: "i" } }
      : {}
    ]
    }

    const total = await User.countDocuments(query);
    const hospitals = await User.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      hospitals,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error fetching hospitals" });
  }
});

// DELETE hospital by ID
router.delete("/hospitals/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Hospital not found" });

    res.status(200).json({ message: "Hospital deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting hospital" });
  }
});

router.get("/recipient", async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", bloodGroup } = req.query;

    const query = {
      role: 'recipient',
      $and: [
        search
          ? {
              $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
              ],
            }
          : {},
        bloodGroup ? { bloodGroup } : {},
      ],
    };

    const total = await User.countDocuments(query);
    const data = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ data, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE action
router.delete("/recipient/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Recipient deleted successfully" });
  } catch {
    res.status(500).json({ error: "Error deleting recipient" });
  }
});

router.post("/addStock", verifyToken, verifyRole(["admin"]), async (req, res) => {
  try{
  const { bloodGroup, units,donorName, dateCollected, mode,email } = req.body;
  // const existingBloodGroup = await BloodStock.findOne({ bloodGroup });
  // if(existingBloodGroup){
  //   const updatedStock = await BloodStock.findOneAndUpdate(
  //     { bloodGroup },
  //     { $inc: { units: +units } }, 
  //     { new: true }
  //   );
  //   return res.status(200).json(updatedStock);
    // }
  let bloodStock;
  
  if(mode==="app" && email){
    const appUserDonor = await User.findOne({email:email});
    if (!appUserDonor) {
      return res.status(404).json({ message: 'Registered donor not found' });
    }
    const matchBloodGroup = appUserDonor.bloodGroup===bloodGroup;
    if(!matchBloodGroup){
      return res.status(404).json({ message: 'Blood Group does not match please enter correct blood group' });
    }
    bloodStock = new BloodStock({donor:appUserDonor._id,bloodGroup,units, donorName, dateCollected,mode,email});
  } else{
    bloodStock = new BloodStock({bloodGroup, units, donorName, dateCollected,mode,email});
  }
  await bloodStock.save();

  console.log("BloodGroupSummary",BloodGroupSummary);

  await BloodGroupSummary.updateOne(
    { bloodGroup: bloodGroup },
    { $inc: { totalUnits: units } },
    { upsert: true }
  );

  return res.status(200).json(bloodStock);
  }catch (err) {
    console.error('Error saving blood stock:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get("/donation-requests", async (req, res) => {

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, bloodGroup, status } = req.query;

    const query = {};
    const donorQuery = {};

    // If search is provided, filter donors by name (case-insensitive)
    if (search) {
      donorQuery.fullName = { $regex: search, $options: "i" };
    }

    // If bloodGroup filter for donors
    if (bloodGroup) {
      donorQuery.bloodGroup = bloodGroup;
    }

    // If status filter for appointments
    if (status) {
      query.status = status;
    }

    // Fetch donors based on donorQuery if any filters exist on donor (search or blood group)
    let donorIds = [];
    if (Object.keys(donorQuery).length > 0) {
      const donors = await User.find(donorQuery);
      if (donors.length === 0) {
        // No donors match, return empty results
        return res.json({
          data: [],
          totalPages: 1,
          currentPage: page,
        });
      }
      donorIds = donors.map(d => d._id);
      query.donor = { $in: donorIds };
    } 
    // Else no donor filter, no search or bloodGroup filters, so query all appointments (with optional status)

    // Get total count of appointments matching query
    const total = await Appointment.countDocuments(query);

    // Get paginated appointments
    const appointments = await Appointment.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ date: -1 });

    // For each appointment, fetch donor info
    // We'll do batch user fetch to optimize
    const uniqueDonorIds = [...new Set(appointments.map(a => a.donor.toString()))];
    const donorsForAppointments = await User.find({ _id: { $in: uniqueDonorIds } });
    // Map donors by id for quick access
    const donorMap = {};
    donorsForAppointments.forEach(donor => {
      donorMap[donor._id.toString()] = {
        fullName: donor.fullName,
        bloodGroup: donor.bloodGroup
      };
    });

    // Combine appointment and donor info for clearer response
    const data = appointments.map(appointment => ({
      appointment,
      donor: donorMap[appointment.donor.toString()] || {}
    }));

    res.json({
      data,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }

});

router.patch("/donation-requests/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Data not found" });
    }

    res.json(updated);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

module.exports = router;





  




