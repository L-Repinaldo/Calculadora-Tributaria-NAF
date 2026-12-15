const jwt = require('jsonwebtoken');

const optionalAuthMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        req.userId = null;
        return next();
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
        req.userId = null;
        return next();
    }

    const token = parts[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret'
        );

        req.userId = decoded && decoded.id ? decoded.id : null;
    } catch (error) {
        req.userId = null;
    }

    return next();
};

module.exports = optionalAuthMiddleware;
