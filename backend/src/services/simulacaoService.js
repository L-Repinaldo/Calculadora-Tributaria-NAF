const PARAMETROS_TRIBUTARIOS_2026 = require('../config/parametrosTributarios2026');
const simulacaoRepository = require('../repositories/simulacaoRepository');
const AppError = require('../utils/errors/globalError');
const CalculoError = require('../utils/errors/calculoError');

const roundCurrency = (value) => {
    return Math.round((value + Number.EPSILON) * 100) / 100;
};

const roundRate = (value) => {
    return Math.round((value + Number.EPSILON) * 1000000) / 1000000;
};

const parseNonNegativeNumber = (value, fieldName, { required = false, greaterThanZero = false } = {}) => {
    if (value === undefined || value === null || value === '') {
        if (required) {
            throw new CalculoError(`O campo ${fieldName} é obrigatório.`, 400);
        }
        return 0;
    }

    if (typeof value === 'boolean') {
        throw new CalculoError(`O campo ${fieldName} deve ser um número válido.`, 400);
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
        throw new CalculoError(`O campo ${fieldName} deve ser um número válido.`, 400);
    }

    if (greaterThanZero && parsed <= 0) {
        throw new CalculoError(`O campo ${fieldName} deve ser maior que zero.`, 400);
    }

    if (!greaterThanZero && parsed < 0) {
        throw new CalculoError(`O campo ${fieldName} não pode ser negativo.`, 400);
    }

    return parsed;
};

const cloneFallbackParametros = () => {
    return {
        anoVigencia: PARAMETROS_TRIBUTARIOS_2026.anoVigencia,
        salarioMinimo: PARAMETROS_TRIBUTARIOS_2026.salarioMinimo,
        inss: { ...PARAMETROS_TRIBUTARIOS_2026.inss },
        irpf: {
            descontoSimplificadoMensal: PARAMETROS_TRIBUTARIOS_2026.irpf.descontoSimplificadoMensal,
            tabelaProgressivaMensal: PARAMETROS_TRIBUTARIOS_2026.irpf.tabelaProgressivaMensal.map((f) => ({ ...f })),
            redutorLei15270: { ...PARAMETROS_TRIBUTARIOS_2026.irpf.redutorLei15270 }
        },
        simplesNacional: {
            fatorRMinimo: PARAMETROS_TRIBUTARIOS_2026.simplesNacional.fatorRMinimo,
            limiteAnualRBT12: PARAMETROS_TRIBUTARIOS_2026.simplesNacional.limiteAnualRBT12,
            anexoIII: PARAMETROS_TRIBUTARIOS_2026.simplesNacional.anexoIII.map((f) => ({ ...f })),
            anexoV: PARAMETROS_TRIBUTARIOS_2026.simplesNacional.anexoV.map((f) => ({ ...f }))
        },
        reformaTributaria2026: { ...PARAMETROS_TRIBUTARIOS_2026.reformaTributaria2026 }
    };
};

const carregarParametrosTributarios = async () => {
    const parametros = cloneFallbackParametros();
    const registrosBanco = await simulacaoRepository.findParametrosTributarios(2026);

    if (!registrosBanco || registrosBanco.length === 0) {
        return {
            parametros,
            origem: 'fallback_2026'
        };
    }

    let aplicouParametroBanco = false;

    for (const registro of registrosBanco) {
        const chave = registro.chave;
        const valor = registro.valorJson;

        if (!chave || valor === undefined || valor === null) {
            continue;
        }

        switch (chave) {
            case 'SALARIO_MINIMO':
                if (typeof valor === 'number' && Number.isFinite(valor)) {
                    parametros.salarioMinimo = valor;
                    aplicouParametroBanco = true;
                } else if (typeof valor.valor === 'number' && Number.isFinite(valor.valor)) {
                    parametros.salarioMinimo = valor.valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'INSS_PARAMETROS':
                parametros.inss = { ...parametros.inss, ...valor };
                aplicouParametroBanco = true;
                break;
            case 'IRPF_TABELA_MENSAL':
                if (Array.isArray(valor) && valor.length > 0) {
                    parametros.irpf.tabelaProgressivaMensal = valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'IRPF_DESCONTO_SIMPLIFICADO':
                if (typeof valor === 'number' && Number.isFinite(valor)) {
                    parametros.irpf.descontoSimplificadoMensal = valor;
                    aplicouParametroBanco = true;
                } else if (typeof valor.valor === 'number' && Number.isFinite(valor.valor)) {
                    parametros.irpf.descontoSimplificadoMensal = valor.valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'IRPF_REDUTOR_LEI_15270':
                parametros.irpf.redutorLei15270 = { ...parametros.irpf.redutorLei15270, ...valor };
                aplicouParametroBanco = true;
                break;
            case 'SIMPLES_ANEXO_III':
                if (Array.isArray(valor) && valor.length > 0) {
                    parametros.simplesNacional.anexoIII = valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'SIMPLES_ANEXO_V':
                if (Array.isArray(valor) && valor.length > 0) {
                    parametros.simplesNacional.anexoV = valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'SIMPLES_FATOR_R_MINIMO':
                if (typeof valor === 'number' && Number.isFinite(valor)) {
                    parametros.simplesNacional.fatorRMinimo = valor;
                    aplicouParametroBanco = true;
                } else if (typeof valor.valor === 'number' && Number.isFinite(valor.valor)) {
                    parametros.simplesNacional.fatorRMinimo = valor.valor;
                    aplicouParametroBanco = true;
                }
                break;
            case 'REFORMA_TRIBUTARIA_2026':
                parametros.reformaTributaria2026 = { ...parametros.reformaTributaria2026, ...valor };
                aplicouParametroBanco = true;
                break;
            default:
                break;
        }
    }

    return {
        parametros,
        origem: aplicouParametroBanco ? 'banco' : 'fallback_2026'
    };
};

const localizarFaixaProgressiva = (valor, faixas) => {
    for (const faixa of faixas) {
        if (faixa.ate === null || faixa.ate === undefined || valor <= faixa.ate) {
            return faixa;
        }
    }
    return faixas[faixas.length - 1];
};

const calcularIrpfMensal = ({ rendaBruta, deducoesLegais, tipoDeducaoLegal, parametros }) => {
    const descontoSimplificado = parametros.irpf.descontoSimplificadoMensal;

    if (rendaBruta <= 0) {
        return {
            tipoDeducaoAplicada: tipoDeducaoLegal,
            valorDeducaoAplicada: 0,
            baseCalculoIRPF: 0,
            faixaIRPF: 1,
            aliquotaIRPF: 0,
            parcelaDeduzirIRPF: 0,
            irpfBruto: 0,
            redutorLei15270: 0,
            irpfFinal: 0
        };
    }

    const usarDescontoSimplificado = descontoSimplificado > deducoesLegais;
    const valorDeducaoAplicada = roundCurrency(
        usarDescontoSimplificado ? descontoSimplificado : deducoesLegais
    );
    const tipoDeducaoAplicada = usarDescontoSimplificado
        ? 'descontoSimplificado'
        : tipoDeducaoLegal;

    const baseCalculoIRPF = Math.max(0, roundCurrency(rendaBruta - valorDeducaoAplicada));
    const faixa = localizarFaixaProgressiva(baseCalculoIRPF, parametros.irpf.tabelaProgressivaMensal);

    const irpfBruto = Math.max(
        0,
        roundCurrency(baseCalculoIRPF * faixa.aliquota - faixa.parcelaDeduzir)
    );

    const redutorConfig = parametros.irpf.redutorLei15270;
    let redutorPotencial = 0;

    if (rendaBruta <= redutorConfig.limiteIsencaoTotal) {
        // Até R$ 5.000,00 de renda bruta mensal: zera o imposto devido (redução de até R$ 312,89)
        redutorPotencial = Math.min(irpfBruto, redutorConfig.reducaoMaximaAteLimite);
    } else if (rendaBruta <= redutorConfig.limiteTransicao) {
        // De R$ 5.000,01 até R$ 7.350,00: redução linear 978,62 - (0,133145 * rendaBrutaMensal)
        redutorPotencial = Math.max(
            0,
            redutorConfig.constanteLinear - (redutorConfig.fatorLinear * rendaBruta)
        );
    } else {
        redutorPotencial = 0;
    }

    const redutorLei15270 = roundCurrency(Math.min(irpfBruto, redutorPotencial));
    const irpfFinal = Math.max(0, roundCurrency(irpfBruto - redutorLei15270));

    return {
        tipoDeducaoAplicada,
        valorDeducaoAplicada,
        baseCalculoIRPF,
        faixaIRPF: faixa.faixa,
        aliquotaIRPF: faixa.aliquota,
        parcelaDeduzirIRPF: faixa.parcelaDeduzir,
        irpfBruto,
        redutorLei15270,
        irpfFinal
    };
};

const formatarSimulacaoResposta = (registro) => {
    if (!registro) {
        return null;
    }

    return {
        id: registro.id || null,
        userId: registro.userId || null,
        profissaoId: registro.profissaoId || null,
        tipoProfissao: registro.tipoProfissao,
        profissao: registro.tipoProfissao,
        rendaMensal: registro.rendaMensal,
        custosMensais: registro.custosMensais,
        folhaMensal: registro.folhaMensal,
        impostoPF: registro.impostoPF,
        impostoPJ: registro.impostoPJ,
        melhorOpcao: registro.melhorOpcao,
        economiaMensal: registro.economiaMensal,
        economiaAnual: registro.economiaAnual,
        fatorR: registro.fatorR,
        anexoSimples: registro.anexoSimples,
        memoriaCalculo: registro.memoriaCalculo,
        createdAt: registro.createdAt
    };
};

const simulacaoService = {
    async criarSimulacao(input, userId = null) {
        const profissaoTexto = typeof input.profissao === 'string' && input.profissao.trim()
            ? input.profissao.trim()
            : (typeof input.tipoProfissao === 'string' && input.tipoProfissao.trim()
                ? input.tipoProfissao.trim()
                : null);

        const profissaoIdInformado = typeof input.profissaoId === 'string' && input.profissaoId.trim()
            ? input.profissaoId.trim()
            : null;

        if (!profissaoTexto && !profissaoIdInformado) {
            throw CalculoError.MissingFields();
        }

        const rendaMensal = parseNonNegativeNumber(input.rendaMensal, 'rendaMensal', {
            required: true,
            greaterThanZero: true
        });

        const custosMensais = parseNonNegativeNumber(input.custosMensais, 'custosMensais', {
            required: false,
            greaterThanZero: false
        });

        const folhaEntrada = input.folhaMensal !== undefined && input.folhaMensal !== null
            ? input.folhaMensal
            : input.proLaboreMensal;

        const folhaMensal = parseNonNegativeNumber(folhaEntrada, 'folhaMensal', {
            required: false,
            greaterThanZero: false
        });

        const { parametros, origem } = await carregarParametrosTributarios();

        const profissaoDb = await simulacaoRepository.findProfissao({
            profissaoId: profissaoIdInformado,
            nome: profissaoTexto
        });

        const tipoProfissao = profissaoDb
            ? profissaoDb.nome
            : (profissaoTexto || profissaoIdInformado);
        const profissaoId = profissaoDb ? profissaoDb.id : profissaoIdInformado;

        // --- 1. CÁLCULO PESSOA FÍSICA (PF — Autônomo / Carnê-Leão 2026) ---
        const baseInssPF = Math.min(rendaMensal, parametros.inss.teto);
        const inssPF = roundCurrency(baseInssPF * parametros.inss.aliquotaContribuinteIndividual);
        const totalDeducoesLegaisPF = roundCurrency(inssPF + custosMensais);

        const irpfPF = calcularIrpfMensal({
            rendaBruta: rendaMensal,
            deducoesLegais: totalDeducoesLegaisPF,
            tipoDeducaoLegal: 'livroCaixa',
            parametros
        });

        const totalImpostosPF = roundCurrency(inssPF + irpfPF.irpfFinal);
        const aliquotaEfetivaPF = roundRate(totalImpostosPF / rendaMensal);

        // --- 2. CÁLCULO PESSOA JURÍDICA (PJ — Simples Nacional + Reforma 2026) ---
        const rbt12Projetada = roundCurrency(rendaMensal * 12);
        const folha12MesesProjetada = roundCurrency(folhaMensal * 12);
        const fatorRBruto = folha12MesesProjetada / rbt12Projetada;
        const fatorR = roundRate(fatorRBruto);

        const enquadraAnexoIII = (fatorRBruto + 1e-9) >= parametros.simplesNacional.fatorRMinimo;
        const anexoSimples = enquadraAnexoIII ? 'Anexo III' : 'Anexo V';
        const tabelaAnexo = enquadraAnexoIII
            ? parametros.simplesNacional.anexoIII
            : parametros.simplesNacional.anexoV;

        const faixaSimplesObj = localizarFaixaProgressiva(rbt12Projetada, tabelaAnexo);
        const aliquotaNominal = faixaSimplesObj.aliquotaNominal;
        const parcelaDeduzir = faixaSimplesObj.parcelaDeduzir;

        const aliquotaEfetivaSimplesBruta = Math.max(
            0,
            ((rbt12Projetada * aliquotaNominal) - parcelaDeduzir) / rbt12Projetada
        );
        const aliquotaEfetivaSimples = roundRate(aliquotaEfetivaSimplesBruta);
        const valorDAS = roundCurrency(rendaMensal * aliquotaEfetivaSimplesBruta);

        // Encargos sobre Pró-Labore (INSS 11% respeitando teto + IRPF 2026 com redutor Lei 15.270/2025)
        const baseInssProLabore = Math.min(folhaMensal, parametros.inss.teto);
        const inssProLabore = roundCurrency(baseInssProLabore * parametros.inss.aliquotaProLabore);

        const irpfProLaboreCalc = calcularIrpfMensal({
            rendaBruta: folhaMensal,
            deducoesLegais: inssProLabore,
            tipoDeducaoLegal: 'inss',
            parametros
        });

        const irpfProLabore = irpfProLaboreCalc.irpfFinal;
        const totalEncargosProLabore = roundCurrency(inssProLabore + irpfProLabore);

        // Reforma Tributária 2026 (LC nº 214/2025 — alíquotas-teste CBS 0,9% e IBS 0,1%)
        const cbs09 = roundCurrency(rendaMensal * parametros.reformaTributaria2026.aliquotaCbs);
        const ibs01 = roundCurrency(rendaMensal * parametros.reformaTributaria2026.aliquotaIbs);
        const totalCbsIbs = roundCurrency(cbs09 + ibs01);

        const totalImpostosPJ = roundCurrency(valorDAS + totalEncargosProLabore + totalCbsIbs);
        const aliquotaEfetivaPJ = roundRate(totalImpostosPJ / rendaMensal);

        // --- 3. COMPARAÇÃO TRIBUTÁRIA ---
        const melhorOpcao = totalImpostosPJ < totalImpostosPF ? 'PJ' : 'PF';
        const economiaMensal = roundCurrency(Math.abs(totalImpostosPF - totalImpostosPJ));
        const economiaAnual = roundCurrency(economiaMensal * 12);

        const memoriaCalculo = {
            pf: {
                rendaBruta: roundCurrency(rendaMensal),
                inss: inssPF,
                deducaoAplicada: {
                    tipo: irpfPF.tipoDeducaoAplicada,
                    valorAplicado: irpfPF.valorDeducaoAplicada,
                    livroCaixa: {
                        custosMensais: roundCurrency(custosMensais),
                        inss: inssPF,
                        totalDeducoesLegais: totalDeducoesLegaisPF
                    },
                    descontoSimplificado: parametros.irpf.descontoSimplificadoMensal
                },
                baseCalculoIRPF: irpfPF.baseCalculoIRPF,
                irpfBruto: irpfPF.irpfBruto,
                redutorLei15270: irpfPF.redutorLei15270,
                irpfFinal: irpfPF.irpfFinal,
                totalImpostosPF,
                aliquotaEfetivaPF
            },
            pj: {
                rbt12Projetada,
                fatorR,
                anexoSimples,
                faixaSimples: faixaSimplesObj.faixa,
                aliquotaNominal,
                parcelaDeduzir,
                aliquotaEfetivaSimples,
                valorDAS,
                encargosProLabore: {
                    proLaboreMensal: roundCurrency(folhaMensal),
                    inssProLabore,
                    irpfProLabore,
                    redutorLei15270ProLabore: irpfProLaboreCalc.redutorLei15270,
                    totalEncargosProLabore
                },
                reformaTributaria2026: {
                    aliquotaCbs: parametros.reformaTributaria2026.aliquotaCbs,
                    aliquotaIbs: parametros.reformaTributaria2026.aliquotaIbs,
                    cbs09,
                    ibs01,
                    totalCbsIbs
                },
                totalImpostosPJ,
                aliquotaEfetivaPJ
            },
            parametrosUtilizados: {
                origem,
                anoVigencia: parametros.anoVigencia,
                salarioMinimo: parametros.salarioMinimo,
                tetoINSS: parametros.inss.teto,
                aliquotaInssContribuinteIndividual: parametros.inss.aliquotaContribuinteIndividual,
                aliquotaInssProLabore: parametros.inss.aliquotaProLabore,
                descontoSimplificadoMensal: parametros.irpf.descontoSimplificadoMensal,
                fatorRMinimo: parametros.simplesNacional.fatorRMinimo,
                aliquotaCbs: parametros.reformaTributaria2026.aliquotaCbs,
                aliquotaIbs: parametros.reformaTributaria2026.aliquotaIbs
            }
        };

        const simulacaoSalva = await simulacaoRepository.createSimulacao({
            userId,
            profissaoId,
            tipoProfissao,
            rendaMensal: roundCurrency(rendaMensal),
            custosMensais: roundCurrency(custosMensais),
            folhaMensal: roundCurrency(folhaMensal),
            impostoPF: totalImpostosPF,
            impostoPJ: totalImpostosPJ,
            melhorOpcao,
            economiaMensal,
            economiaAnual,
            fatorR,
            anexoSimples,
            memoriaCalculo
        });

        return formatarSimulacaoResposta(simulacaoSalva);
    },

    async listarSimulacoes(userId = null) {
        const simulacoes = await simulacaoRepository.findAllSimulacoes({ userId });
        return simulacoes.map(formatarSimulacaoResposta);
    },

    async obterSimulacaoPorId(id, userId = null) {
        if (!id || typeof id !== 'string' || !id.trim()) {
            throw new AppError('ID da simulação inválido.', 400);
        }

        const simulacao = await simulacaoRepository.findSimulacaoById(id.trim());

        if (!simulacao) {
            throw new AppError('Simulação não encontrada.', 404);
        }

        if (userId && simulacao.userId && simulacao.userId !== userId) {
            throw new AppError('Acesso negado a esta simulação.', 403);
        }

        return formatarSimulacaoResposta(simulacao);
    },

    async removerSimulacao(id, userId = null) {
        if (!id || typeof id !== 'string' || !id.trim()) {
            throw new AppError('ID da simulação inválido.', 400);
        }

        const simulacaoExistente = await simulacaoRepository.findSimulacaoById(id.trim());

        if (!simulacaoExistente) {
            throw new AppError('Simulação não encontrada.', 404);
        }

        if (userId && simulacaoExistente.userId && simulacaoExistente.userId !== userId) {
            throw new AppError('Acesso negado para remover esta simulação.', 403);
        }

        const removida = await simulacaoRepository.deleteSimulacaoById(id.trim());

        if (!removida) {
            throw new AppError('Simulação não encontrada.', 404);
        }

        return formatarSimulacaoResposta(removida);
    }
};

module.exports = simulacaoService;
