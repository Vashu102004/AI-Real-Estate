const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    forgotPasswordLimiter,
    resetPasswordLimiter
} = require('../middleware/passwordResetLimiter');

const {
    registerUser,
    loginUser,
    getMe,
    forgotPassword,
    resetPassword
} = require('../controllers/authController');

// Registration & Login
router.post('/register', registerUser);
router.post('/login', loginUser);

// Password Reset
router.post(
    '/forgot-password',
    forgotPasswordLimiter,
    forgotPassword
);

router.post(
    '/reset-password',
    resetPasswordLimiter,
    resetPassword
);

// Verify authenticated user
router.get('/me', authMiddleware, getMe);

module.exports = router;