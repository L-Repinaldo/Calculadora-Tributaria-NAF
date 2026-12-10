const AppError = require('./globalError');

class CalculoError extends AppError {
    constructor(message, statusCode) {
        super(message, statusCode);
        this.name = 'CalculoError';
    }

    static MissingFields() {
        return new CalculoError("Profissão e Faturamento são obrigatórios.", 400);
    }

    static InvalidValues() {
        return new CalculoError("Os valores informados para o cálculo são inválidos.", 400);
    }

    static ServerError() {
        return new CalculoError( "Erro interno do servidor ao processar o cálculo tributário.", 500);
    }

    static HistoryError() {
        return new CalculoError("Erro interno ao buscar o histórico de cálculos.", 500);
    }
}

module.exports = CalculoError;