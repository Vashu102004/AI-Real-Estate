const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuthMiddleware } = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    aiRateLimiter,
    descriptionRateLimiter
} = require('../middleware/aiRateLimiter');

const {
    generatePropertyDescription,
    smartSearch,
    getRecommendations,
    compareProperties,
    chatAssistant
} = require('../controllers/aiController');

// Owner/Admin AI Description Generator
router.post(
    '/generate-description',
    authMiddleware,
    authorizeRoles('owner', 'admin'),
    descriptionRateLimiter,
    generatePropertyDescription
);

// Public AI Smart Search
router.post(
    '/smart-search',
    aiRateLimiter,
    smartSearch
);

// AI Recommendations
router.post(
    '/recommendations',
    optionalAuthMiddleware,
    aiRateLimiter,
    getRecommendations
);

// AI Property Comparison
router.post(
    '/compare',
    aiRateLimiter,
    compareProperties
);

// AI Chat Assistant
router.post(
    '/chat',
    aiRateLimiter,
    chatAssistant
);

module.exports = router;