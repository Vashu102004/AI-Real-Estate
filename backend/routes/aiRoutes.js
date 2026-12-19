const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuthMiddleware } = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    generatePropertyDescription,
    smartSearch,
    getRecommendations,
    compareProperties,
    chatAssistant
} = require('../controllers/aiController');

// Owner/Admin AI Description Generator
router.post('/generate-description', authMiddleware, authorizeRoles('owner', 'admin'), generatePropertyDescription);

// Public / Optional-Auth AI Discovery & Assistant
router.post('/smart-search', smartSearch);
router.post('/recommendations', optionalAuthMiddleware, getRecommendations);
router.post('/compare', compareProperties);
router.post('/chat', chatAssistant);

module.exports = router;
