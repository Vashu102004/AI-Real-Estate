// Admin Authorization Middleware

const adminMiddleware = (req, res, next) => {
    try {
        console.log("ADMIN CHECK:", req.user);

        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = adminMiddleware;


// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMjNjNzhiNTBiNTRhNTQ5NmVlZjI1NCIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NzU5NTk0MCwiZXhwIjoxNzk3NjgyMzQwfQ.Beu4fj4jGsB8bC2N3RcAlBMwqv4u89mn5bFoC41cnGA