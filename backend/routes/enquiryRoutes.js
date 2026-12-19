const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { optionalAuthMiddleware } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    createEnquiry,
    getMyEnquiries,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry,
} = require("../controllers/enquiryController");

// Create enquiry (captures logged-in userId if authenticated)
router.post("/", optionalAuthMiddleware, createEnquiry);

// User's own sent enquiries
router.get("/my", authMiddleware, getMyEnquiries);

// Owner or Admin enquiries management
router.get("/", authMiddleware, authorizeRoles("owner", "admin"), getEnquiries);
router.put("/:id", authMiddleware, authorizeRoles("owner", "admin"), updateEnquiryStatus);
router.delete("/:id", authMiddleware, authorizeRoles("owner", "admin"), deleteEnquiry);

module.exports = router;
