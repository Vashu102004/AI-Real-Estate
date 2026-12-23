const { rateLimit } = require('express-rate-limit');

// Forgot Password: 5 requests per 15 minutes
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many password reset requests. Please try again after 15 minutes.'
    }
});

// Reset Password: 10 requests per 15 minutes
const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many attempts. Please try again later.'
    }
});

module.exports = {
    forgotPasswordLimiter,
    resetPasswordLimiter
};