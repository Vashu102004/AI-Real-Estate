const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const {
    registerUser,
    loginUser,
    getMe,
    resetPassword
} = require('../controllers/authController');

// Registration & Login
router.post('/register', registerUser);
router.post('/login', loginUser);

// Verify current token & role
router.get('/me', authMiddleware, getMe);

// Temporary Password Reset Route (disabled in production)
router.put('/reset-password', resetPassword);

module.exports = router;
