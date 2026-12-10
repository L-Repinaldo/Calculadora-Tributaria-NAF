const AppError = require('../errors/globalError');

const globalErrorHandler = (err, req, res, next) => {

    const isOperational = err instanceof AppError;

    const statusCode = isOperational ? err.statusCode : 500;

    res.status(statusCode).json({
        error: isOperational
            ? err.message
            : "Erro interno do servidor."
    });
};

module.exports = globalErrorHandler;