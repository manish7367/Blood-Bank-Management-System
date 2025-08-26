const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: "UserName already exists" });
    const existingUserWithEmail = await User.findOne({ email });
    if (existingUserWithEmail) return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    let user;
    if(role==="admin"){
      const { fullName } = req.body;
      user = new User({ username, email, password: hashedPassword, role, fullName });
    }
    else if(role==="hospital"){
      const {hospitalName, registrationNumber, hospitalType, address, phoneNumber} = req.body;
      user = new User({ username, email, password: hashedPassword, role, hospitalName, registrationNumber, hospitalType, address, phoneNumber});
    }
    else if(role==="recipient"){
      const {fullName, dob, gender, bloodGroup, phoneNumber, address} = req.body;
      user = new User({ username, email, password: hashedPassword, role, fullName, dob, gender, bloodGroup, address, phoneNumber});
    } 
    else if(role==="donor"){
      const {fullName, dob, gender, bloodGroup, phoneNumber, hasDonatedBefore, medicalCondition, conditionDetails, address} = req.body;
      user = new User({ username, email, password: hashedPassword, role, fullName, dob, gender, bloodGroup, address, phoneNumber, conditionDetails, medicalCondition, hasDonatedBefore});
    }
    await user.save();

    const token = generateToken(user._id, user.role);
    res.json({ token, user: { id: user._id, email: user.email, role: user.role } });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(user._id, user.role);
    res.json({ token, user: { id: user._id, email: user.email, role: user.role } });
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;