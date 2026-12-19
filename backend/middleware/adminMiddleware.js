// Admin Authorization Middleware
const authorizeRoles = require('./roleMiddleware');

const adminMiddleware = authorizeRoles('admin');

module.exports = adminMiddleware;
