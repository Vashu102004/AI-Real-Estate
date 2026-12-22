const { rateLimit } = require('express-rate-limit');

// General AI endpoints limiter
const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes

    limit: 10, // Maximum 10 requests

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many AI requests. Please try again after 15 minutes.'
    }
});

// AI description generator limiter
const descriptionRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many description requests. Please try again after 15 minutes.'
    }
});

module.exports = {
    aiRateLimiter,
    descriptionRateLimiter
};
