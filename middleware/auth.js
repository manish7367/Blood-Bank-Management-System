const jwt = require("jsonwebtoken");
const User = require('../models/User');

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "Access Denied. No Token Provided." });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

const verifyRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden: Access is denied." });
  }
  next();
};


const protect = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader){
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    // const token = authHeader.split(' ')[1];
    // console.log(token);
    const decoded = jwt.verify(authHeader, process.env.JWT_SECRET);
    // console.log(decoded);
    req.donor = await User.findById(decoded.id).select('-password');
    // console.log(req.donor);
    if (!req.donor) return res.status(404).json({ message: 'Donor not found' });
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = protect;


module.exports = { verifyToken, verifyRole, protect };