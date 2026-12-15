const AppError = require('./globalError');

class ParametroError extends AppError {
    constructor(message, statusCode) {
        super(message, statusCode);
        this.name = 'ParametroError';
    }

    static InvalidYear() {
        return new ParametroError("O ano informado para consulta dos parâmetros é inválido.", 400);
    }

    static NotFoundByYear(ano) {
        return new ParametroError(`Parâmetros tributários não encontrados para o ano ${ano}.`, 404);
    }

    static ProfissoesError() {
        return new ParametroError("Erro interno ao buscar a lista de profissões.", 500);
    }

    static ParametrosError() {
        return new ParametroError("Erro interno ao buscar os parâmetros tributários.", 500);
    }
}

module.exports = ParametroError;
