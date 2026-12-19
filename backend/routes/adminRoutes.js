const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const {
    getAdminStats,
    getAllPropertiesAdmin,
    getPendingProperties,
    approveProperty,
    rejectProperty,
    deletePropertyAdmin,
    getAllUsers,
    updateUserAdmin,
    deleteUserAdmin
} = require('../controllers/adminController');

// All routes require Admin Authentication
router.use(authMiddleware, adminMiddleware);

// Dashboard Stats & Analytics
router.get('/stats', getAdminStats);

// Properties Management
router.get('/properties', getAllPropertiesAdmin);
router.get('/properties/pending', getPendingProperties);
router.put('/properties/:id/approve', approveProperty);
router.put('/properties/:id/reject', rejectProperty);
router.delete('/properties/:id', deletePropertyAdmin);

// User Management
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUserAdmin);
router.delete('/users/:id', deleteUserAdmin);

module.exports = router;
