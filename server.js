const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const hospitalRoutes = require("./routes/hospital");
const donorRoutes = require("./routes/donor");
const recipientRoutes = require("./routes/recipient");
const bloodDonationsRoutes = require("./routes/bloodDonations");
const donorRoutesAdmin = require('./routes/donorRoutes');
const bloodRequestRoutes = require("./routes/bloodRequestRoutes");
const bloodRequestRecipient = require("./routes/bloodRequestRecipient");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.error(err));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/hospital", hospitalRoutes);
app.use("/api/donor", donorRoutes);
app.use("/api/recipient", recipientRoutes);
app.use("/api/donations",bloodDonationsRoutes);
app.use('/api/donors', donorRoutesAdmin);
app.use("/api/blood-requests", bloodRequestRoutes);
app.use("/api/blood-request-recipient",bloodRequestRecipient);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
