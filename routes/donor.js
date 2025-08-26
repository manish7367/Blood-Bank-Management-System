const express = require("express");
const router = express.Router();
const BloodStock = require("../models/BloodStock");
const { verifyToken, verifyRole, protect } = require("../middleware/auth");
const Appointment = require("../models/Appointment");

// Donor Dashboard
router.get("/dashboard", verifyToken, verifyRole(["donor"]), protect, async(req, res) => {
  try{
    const totalDonations = await BloodStock.countDocuments({donor: req.donor._id});
    const latestDonation = await BloodStock.findOne({ donor: req.donor._id })
        .sort({ dateCollected: -1 })
        .select('dateCollected');
    const lastDonation= latestDonation ? latestDonation.dateCollected : "";
    const pendingApprovals = await Appointment.countDocuments({donor: req.donor._id ,status: "pending"});
    const today = new Date();
    today.setHours(0, 0, 0, 0); // set to start of the day

    const upcomingAppointments = await Appointment.countDocuments({
    donor: req.donor._id,
    date: { $gte: today }
});
    res.status(200).json({
      totalDonations,
      lastDonation,
      pendingApprovals,
      upcomingAppointments,
    });
  } catch(error){
    console.log(error);
    res.status(500).json({ message: 'Something went wrong', error });
  }
});

// Book appointment
router.post("/book-appointment", verifyToken, verifyRole(["donor"]), protect , async (req, res) => {
  try {
    const { date, timeSlot, lastDonationDate } = req.body;
  
    // const latestDonation = await BloodStock.findOne({ donor: req.donor._id })
    //     .sort({ dateCollected: -1 })
    //     .select('dateCollected');
    // const lastDonation= latestDonation.dateCollected;


    // const inputDate = new Date(lastDonationDate);
    // const formattedInputDate = `${inputDate.getUTCDate().toString().padStart(2, '0')}/${
    // (inputDate.getUTCMonth() + 1).toString().padStart(2, '0')
    // }/${inputDate.getUTCFullYear()}`;

    // const storedDate = new Date(lastDonation);
    // const formattedStoredDate = `${storedDate.getUTCDate().toString().padStart(2, '0')}/${
    // (storedDate.getUTCMonth() + 1).toString().padStart(2, '0')
    // }/${storedDate.getUTCFullYear()}`;

    // if( formattedInputDate!== formattedStoredDate){
    //   return res.status(401).json({message: "Last Donation date specified is incorrect.Please enter correct date."})
    // }

    const newAppointment = new Appointment({
      donor: req.donor._id,
      date,
      timeSlot,
      lastDonationDate,
    });

    await newAppointment.save();

    res.status(201).json({ message: 'Appointment booked successfully' });
  } catch (error) {
    console.log("Save error",error);
    res.status(500).json({ message: 'Something went wrong', error });
  }
});

// View donation history
router.get("/history", verifyToken, verifyRole(["donor"]), async (req, res) => {
  try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
  
      const { fromDate } = req.query;
  
      const filter = {};
  
      filter.donor = req.user.id;
  
      if (fromDate) {
        filter.requiredDate= fromDate;
      }
  
      const total = await BloodStock.countDocuments(filter);
      const data = await BloodStock.find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });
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

router.get("/view-appointments", verifyToken, verifyRole(["donor"]), async (req, res) => {
 try {
     const page = parseInt(req.query.page) || 1;
     const limit = parseInt(req.query.limit) || 10;
     const skip = (page - 1) * limit;
 
     const { fromDate, status } = req.query;
 
     const filter = {};
 
     filter.donor = req.user.id;
 
     if (fromDate) {
       filter.date= fromDate;
     }
     if (status) {
       filter.status = status;
     }
 
     const total = await Appointment.countDocuments(filter);
     const data = await Appointment.find(filter)
       .skip(skip)
       .limit(limit)
       .sort({ createdAt: -1 });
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

router.delete("/appointments/:id", async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Appointments not found" });

    res.status(200).json({ message: "Appointment Cancelled successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error cancelling appointment" });
  }
});

router.get("/get-appointment/:id",async(req,res)=>{
  try {
    const appointmentToBeUpdated = await Appointment.findOne({_id: req.params.id});
    res.status(200).json(appointmentToBeUpdated);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error getting appointment" });
  }
});

router.put("/update-appointment/:id",async(req,res)=>{
  try {
    const {date, timeSlot, lastDonationDate} = req.body;
    // const latestDonation = await BloodStock.findOne({ donor: req.user.id })
    //     .sort({ dateCollected: -1 })
    //     .select('dateCollected');
    // const lastDonation= latestDonation.dateCollected;


    // const inputDate = new Date(lastDonationDate);
    // const formattedInputDate = `${inputDate.getUTCDate().toString().padStart(2, '0')}/${
    // (inputDate.getUTCMonth() + 1).toString().padStart(2, '0')
    // }/${inputDate.getUTCFullYear()}`;

    // const storedDate = new Date(lastDonation);
    // const formattedStoredDate = `${storedDate.getUTCDate().toString().padStart(2, '0')}/${
    // (storedDate.getUTCMonth() + 1).toString().padStart(2, '0')
    // }/${storedDate.getUTCFullYear()}`;

    // if( formattedInputDate!== formattedStoredDate){
    //   return res.status(401).json({message: "Last Donation date specified is incorrect.Please enter correct date."})
    // }
    const updateData = {
      date,
      timeSlot,
      lastDonationDate,
    }
    const updated = await Appointment.findByIdAndUpdate(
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