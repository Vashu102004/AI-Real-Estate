const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    addProperty,
    getOwnerStats,
    getMyProperties,
    getMySingleProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    updatePropertyAvailability,
    deleteProperty
} = require('../controllers/propertyController');

// Owner Protected Routes (must be defined before /:id)
router.get('/my/stats', authMiddleware, authorizeRoles('owner'), getOwnerStats);
router.get('/my', authMiddleware, authorizeRoles('owner'), getMyProperties);
router.get('/my/:id', authMiddleware, authorizeRoles('owner'), getMySingleProperty);
router.post('/', authMiddleware, authorizeRoles('owner'), addProperty);
router.put('/:id', authMiddleware, authorizeRoles('owner'), updateProperty);
router.patch('/:id/status', authMiddleware, authorizeRoles('owner'), updatePropertyAvailability);
router.delete('/:id', authMiddleware, authorizeRoles('owner', 'admin'), deleteProperty);

// Public Routes
router.get('/', getAllProperties);
router.get('/:id', getSingleProperty);

module.exports = router;
