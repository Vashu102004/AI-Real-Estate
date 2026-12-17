const express = require('express');
const router = express.Router();

const {
    registerUser,
    loginUser,
    resetPassword
} = require('../controllers/authController');
// Temporary Password Reset Route
router.put('/reset-password', resetPassword);
// Registration Route
router.post('/register', registerUser);

// Login Route
router.post('/login', loginUser);

module.exports = router;