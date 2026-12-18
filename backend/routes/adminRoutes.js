const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const {
    getAllPropertiesAdmin,
    getPendingProperties,
    approveProperty,
    rejectProperty
} = require('../controllers/adminController');

// All routes require Admin Authentication
router.use(authMiddleware, adminMiddleware);

// Get All Properties
router.get('/properties', getAllPropertiesAdmin);

// Get Pending Properties
router.get('/properties/pending', getPendingProperties);

// Approve Property
router.put('/properties/:id/approve', approveProperty);

// Reject Property
router.put('/properties/:id/reject', rejectProperty);

module.exports = router;