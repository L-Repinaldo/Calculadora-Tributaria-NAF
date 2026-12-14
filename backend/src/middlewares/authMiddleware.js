const jwt = require('jsonwebtoken');

const AuthError = require('../utils/errors/authError');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        throw AuthError.MissingToken();
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
        throw AuthError.MalformedToken();
    }

    const token = parts[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret'
        );

        req.userId = decoded.id;

        return next();

    } catch (error) {
        if (error instanceof AuthError) {
            throw error;
        }

        throw AuthError.InvalidToken();
    }
};

module.exports = authMiddleware;