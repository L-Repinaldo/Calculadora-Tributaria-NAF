const prisma = require('../config/prisma');
const asyncHandler = require('../utils/handler/asyncHandler');
const ParametroError = require('../utils/errors/parametroError');

const parametroController = {
    listProfissoes: asyncHandler(async (req, res) => {
        const profissoes = await prisma.profissao.findMany({
            where: { ativo: true },
            orderBy: { nome: 'asc' },
            select: {
                id: true,
                slug: true,
                nome: true,
                usaFatorR: true
            }
        });

        return res.status(200).json({
            profissoes
        });
    }),

    getParametros: asyncHandler(async (req, res) => {
        const anoParam = req.query.ano;
        const ano = anoParam === undefined ? 2026 : Number(anoParam);

        if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) {
            throw ParametroError.InvalidYear();
        }

        const parametro = await prisma.parametroTributario.findUnique({
            where: { ano }
        });

        if (!parametro) {
            throw ParametroError.NotFoundByYear(ano);
        }

        return res.status(200).json({
            ano: parametro.ano,
            pf: {
                faixasIrpf: parametro.faixasIrpf,
                configuracoes: parametro.parametrosPf
            },
            pj: {
                aliquotasPorProfissao: parametro.aliquotasPj,
                configuracoes: parametro.parametrosPj
            }
        });
    })
};

module.exports = parametroController;