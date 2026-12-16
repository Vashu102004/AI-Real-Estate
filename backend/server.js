const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const enquiryRoutes = require("./routes/enquiryRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
connectDB();

// Enquiry Routes
app.use("/api/enquiries", enquiryRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("Welcome to EstateIQ API");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});