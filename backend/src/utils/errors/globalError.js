class AppError extends Error {

    constructor(message = "Erro interno do servidor.", statusCode = 500) {
        super(message);

        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;