const AppError = require('./globalError');

class AuthError extends AppError {

    constructor(message, statusCode) {
        super(message, statusCode);
        this.name = 'AuthError';
    }

    static MissingCredentials() {
        return new AuthError("Todos os campos (name, email, password) são obrigatórios.", 400);
    }

    static InvalidCredentials() {
        return new AuthError("Credenciais inválidas.", 401);
    }

    static EmailAlreadyExists() {
        return new AuthError("Este e-mail já está cadastrado.", 409);
    }

    static MissingToken() {
        return new AuthError("Token de acesso não fornecido.", 401);
    }

    static MalformedToken() {
        return new AuthError("Token malformatado.", 401);
    }

    static InvalidToken() {
        return new AuthError("Token inválido ou expirado.", 401);
    }

    static ServerError() {
        return new AuthError("Erro interno do servidor.", 500);
    }
}

module.exports = AuthError;