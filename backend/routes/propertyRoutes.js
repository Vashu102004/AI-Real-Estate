const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    addProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    deleteProperty
} = require('../controllers/propertyController');

// Public Routes
router.get('/', getAllProperties);
router.get('/:id', getSingleProperty);

// Protected Routes
router.post('/', authMiddleware, addProperty);
router.put('/:id', authMiddleware, updateProperty);
router.delete('/:id', authMiddleware, deleteProperty);

module.exports = router;