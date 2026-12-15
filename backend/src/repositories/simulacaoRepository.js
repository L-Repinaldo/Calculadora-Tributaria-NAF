const crypto = require('crypto');
const prisma = require('../config/prisma');
const AppError = require('../utils/errors/globalError');

// Armazenamento em memória usado apenas como fallback defensivo enquanto os
// modelos Profissao, ParametroTributario e Simulacao ainda não foram gerados no Prisma Client.
const inMemorySimulacoes = new Map();

const hasPrismaModel = (modelName, requiredMethod) => {
    return Boolean(
        prisma &&
        prisma[modelName] &&
        typeof prisma[modelName][requiredMethod] === 'function'
    );
};

const isTableNotReadyError = (error) => {
    return Boolean(error && (error.code === 'P2021' || error.code === 'P2022'));
};

const simulacaoRepository = {
    isSimulacaoModelAvailable() {
        return hasPrismaModel('simulacao', 'create');
    },

    async findParametrosTributarios(anoVigencia = 2026) {
        if (!hasPrismaModel('parametroTributario', 'findMany')) {
            return null;
        }

        try {
            const registros = await prisma.parametroTributario.findMany({
                where: {
                    anoVigencia,
                    ativo: true
                }
            });

            if (!Array.isArray(registros) || registros.length === 0) {
                return null;
            }

            return registros;
        } catch (error) {
            if (isTableNotReadyError(error)) {
                return null;
            }
            return null;
        }
    },

    async findProfissao({ profissaoId, nome }) {
        if (!hasPrismaModel('profissao', 'findFirst')) {
            return null;
        }

        try {
            if (profissaoId && typeof prisma.profissao.findUnique === 'function') {
                const byId = await prisma.profissao.findUnique({
                    where: { id: profissaoId }
                });
                if (byId) {
                    return byId;
                }
            }

            if (nome) {
                const normalizedSlug = nome
                    .trim()
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/\s+/g, '-');

                return await prisma.profissao.findFirst({
                    where: {
                        OR: [
                            { nome: { equals: nome.trim(), mode: 'insensitive' } },
                            { slug: { equals: normalizedSlug, mode: 'insensitive' } }
                        ]
                    }
                });
            }

            return null;
        } catch (error) {
            if (isTableNotReadyError(error)) {
                return null;
            }
            return null;
        }
    },

    async createSimulacao(data) {
        const payloadPersistencia = {
            userId: data.userId || null,
            profissaoId: data.profissaoId || null,
            tipoProfissao: data.tipoProfissao,
            rendaMensal: data.rendaMensal,
            custosMensais: data.custosMensais,
            folhaMensal: data.folhaMensal,
            impostoPF: data.impostoPF,
            impostoPJ: data.impostoPJ,
            melhorOpcao: data.melhorOpcao,
            economiaMensal: data.economiaMensal,
            economiaAnual: data.economiaAnual,
            fatorR: data.fatorR,
            anexoSimples: data.anexoSimples,
            memoriaCalculo: data.memoriaCalculo
        };

        if (!hasPrismaModel('simulacao', 'create')) {
            const record = {
                id: crypto.randomUUID(),
                ...payloadPersistencia,
                createdAt: new Date()
            };
            inMemorySimulacoes.set(record.id, record);
            return record;
        }

        try {
            return await prisma.simulacao.create({
                data: payloadPersistencia
            });
        } catch (error) {
            if (isTableNotReadyError(error)) {
                throw new AppError(
                    'Estrutura do banco de dados para Simulação ainda não está disponível.',
                    503
                );
            }
            throw error;
        }
    },

    async findAllSimulacoes({ userId } = {}) {
        if (!hasPrismaModel('simulacao', 'findMany')) {
            const lista = Array.from(inMemorySimulacoes.values());
            const filtrada = userId
                ? lista.filter((item) => item.userId === userId)
                : lista;

            return filtrada.sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        }

        try {
            const where = userId ? { userId } : {};
            return await prisma.simulacao.findMany({
                where,
                orderBy: { createdAt: 'desc' }
            });
        } catch (error) {
            if (isTableNotReadyError(error)) {
                throw new AppError(
                    'Estrutura do banco de dados para Simulação ainda não está disponível.',
                    503
                );
            }
            throw error;
        }
    },

    async findSimulacaoById(id) {
        if (!hasPrismaModel('simulacao', 'findUnique')) {
            return inMemorySimulacoes.get(id) || null;
        }

        try {
            return await prisma.simulacao.findUnique({
                where: { id }
            });
        } catch (error) {
            if (isTableNotReadyError(error)) {
                throw new AppError(
                    'Estrutura do banco de dados para Simulação ainda não está disponível.',
                    503
                );
            }
            throw error;
        }
    },

    async deleteSimulacaoById(id) {
        if (!hasPrismaModel('simulacao', 'delete')) {
            const existing = inMemorySimulacoes.get(id);
            if (!existing) {
                return null;
            }
            inMemorySimulacoes.delete(id);
            return existing;
        }

        try {
            return await prisma.simulacao.delete({
                where: { id }
            });
        } catch (error) {
            if (error && error.code === 'P2025') {
                return null;
            }
            if (isTableNotReadyError(error)) {
                throw new AppError(
                    'Estrutura do banco de dados para Simulação ainda não está disponível.',
                    503
                );
            }
            throw error;
        }
    }
};

module.exports = simulacaoRepository;
