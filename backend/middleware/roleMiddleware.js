// Role-Based Authorization Middleware
const authorizeRoles = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((r) => r.trim().toLowerCase());

    return (req, res, next) => {
        const userRole = (req.user?.role || '').trim().toLowerCase();

        if (!req.user || !normalizedAllowed.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${normalizedAllowed.join(' or ')}.`
            });
        }

        next();
    };
};

module.exports = authorizeRoles;
