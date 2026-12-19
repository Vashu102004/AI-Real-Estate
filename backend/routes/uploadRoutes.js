const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { uploadImages } = require('../controllers/uploadController');

router.post('/images', authMiddleware, authorizeRoles('owner', 'admin'), uploadImages);

module.exports = router;
