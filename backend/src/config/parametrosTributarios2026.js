const PARAMETROS_TRIBUTARIOS_2026 = {
    anoVigencia: 2026,
    salarioMinimo: 1621.00,
    inss: {
        teto: 8475.55,
        aliquotaContribuinteIndividual: 0.20,
        aliquotaProLabore: 0.11
    },
    irpf: {
        descontoSimplificadoMensal: 607.20,
        tabelaProgressivaMensal: [
            { faixa: 1, ate: 2428.80, aliquota: 0.000, parcelaDeduzir: 0.00 },
            { faixa: 2, ate: 2826.65, aliquota: 0.075, parcelaDeduzir: 182.16 },
            { faixa: 3, ate: 3751.05, aliquota: 0.150, parcelaDeduzir: 394.16 },
            { faixa: 4, ate: 4664.68, aliquota: 0.225, parcelaDeduzir: 675.49 },
            { faixa: 5, ate: Infinity, aliquota: 0.275, parcelaDeduzir: 908.73 }
        ],
        redutorLei15270: {
            limiteIsencaoTotal: 5000.00,
            reducaoMaximaAteLimite: 312.89,
            limiteTransicao: 7350.00,
            constanteLinear: 978.62,
            fatorLinear: 0.133145
        }
    },
    simplesNacional: {
        fatorRMinimo: 0.28,
        limiteAnualRBT12: 4800000.00,
        anexoIII: [
            { faixa: 1, ate: 180000.00, aliquotaNominal: 0.060, parcelaDeduzir: 0.00 },
            { faixa: 2, ate: 360000.00, aliquotaNominal: 0.112, parcelaDeduzir: 9360.00 },
            { faixa: 3, ate: 720000.00, aliquotaNominal: 0.135, parcelaDeduzir: 17640.00 },
            { faixa: 4, ate: 1800000.00, aliquotaNominal: 0.160, parcelaDeduzir: 35640.00 },
            { faixa: 5, ate: 3600000.00, aliquotaNominal: 0.210, parcelaDeduzir: 125640.00 },
            { faixa: 6, ate: 4800000.00, aliquotaNominal: 0.330, parcelaDeduzir: 648000.00 }
        ],
        anexoV: [
            { faixa: 1, ate: 180000.00, aliquotaNominal: 0.155, parcelaDeduzir: 0.00 },
            { faixa: 2, ate: 360000.00, aliquotaNominal: 0.180, parcelaDeduzir: 4500.00 },
            { faixa: 3, ate: 720000.00, aliquotaNominal: 0.195, parcelaDeduzir: 9900.00 },
            { faixa: 4, ate: 1800000.00, aliquotaNominal: 0.205, parcelaDeduzir: 17100.00 },
            { faixa: 5, ate: 3600000.00, aliquotaNominal: 0.230, parcelaDeduzir: 62100.00 },
            { faixa: 6, ate: 4800000.00, aliquotaNominal: 0.305, parcelaDeduzir: 540000.00 }
        ]
    },
    reformaTributaria2026: {
        aliquotaCbs: 0.009,
        aliquotaIbs: 0.001
    }
};

module.exports = PARAMETROS_TRIBUTARIOS_2026;
