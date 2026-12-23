const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function resolveUserFromToken(token) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is missing in environment configuration');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id)
        .select('-password +tokenVersion');

    if (!user || user.isActive === false) {
        return null;
    }

    // Check JWT version
    const currentVersion = user.tokenVersion || 0;
    const tokenVersion = decoded.tokenVersion ?? 0;

    if (tokenVersion !== currentVersion) {
        return null;
    }

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        city: user.city || 'Indore',
        role: (user.role || 'user').trim().toLowerCase(),
        favourites: Array.isArray(user.favourites)
            ? user.favourites.map((f) => f.toString())
            : []
    };
}

// Required Authentication Middleware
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

// Optional Authentication Middleware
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
        // Ignore invalid optional tokens
    }

    next();
};

module.exports = authMiddleware;
module.exports.optionalAuthMiddleware = optionalAuthMiddleware;