const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createEnquiry,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry,
} = require("../controllers/enquiryController");

// Protected Routes

// POST - Create New Enquiry
router.post("/", authMiddleware, createEnquiry);

// GET - Fetch All Enquiries
router.get("/", authMiddleware, getEnquiries);

// PUT - Update Enquiry Status
router.put("/:id", authMiddleware, updateEnquiryStatus);

// DELETE - Delete Enquiry
router.delete("/:id", authMiddleware, deleteEnquiry);

module.exports = router;