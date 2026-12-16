const express = require("express");

const router = express.Router();

const {
    createEnquiry,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry,
} = require("../controllers/enquiryController");

// POST - Create New Enquiry
router.post("/", createEnquiry);

// GET - Fetch All Enquiries
router.get("/", getEnquiries);

// PUT - Update Enquiry Status
router.put("/:id", updateEnquiryStatus);

// DELETE - Delete Enquiry
router.delete("/:id", deleteEnquiry);

module.exports = router;