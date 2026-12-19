const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function resolveUserFromToken(token) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is missing in environment configuration');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user || user.isActive === false) {
        return null;
    }

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        city: user.city || 'Indore',
        role: (user.role || 'user').trim().toLowerCase(),
        favourites: Array.isArray(user.favourites) ? user.favourites.map((f) => f.toString()) : []
    };
}

// Authentication Middleware (Required)
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        const token = authHeader.split(' ')[1];
        const userInfo = await resolveUserFromToken(token);

        if (!userInfo) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token or account inactive.'
            });
        }

        req.user = userInfo;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};

// Optional Authentication Middleware (Attaches req.user if valid token present)
const optionalAuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const userInfo = await resolveUserFromToken(token);
            if (userInfo) {
                req.user = userInfo;
            }
        }
    } catch {
        // Ignore invalid optional tokens so public actions still succeed
    }
    next();
};

module.exports = authMiddleware;
module.exports.optionalAuthMiddleware = optionalAuthMiddleware;
