const asyncHandler = require('../utils/handler/asyncHandler');
const simulacaoService = require('../services/simulacaoService');

const simulacaoController = {
    create: asyncHandler(async (req, res) => {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const userId = req.userId || null;

        const simulacao = await simulacaoService.criarSimulacao(body, userId);

        return res.status(201).json(simulacao);
    }),

    list: asyncHandler(async (req, res) => {
        const userId = req.userId || null;

        const historico = await simulacaoService.listarSimulacoes(userId);

        return res.status(200).json(historico);
    }),

    getById: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const userId = req.userId || null;

        const simulacao = await simulacaoService.obterSimulacaoPorId(id, userId);

        return res.status(200).json(simulacao);
    }),

    remove: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const userId = req.userId || null;

        const removida = await simulacaoService.removerSimulacao(id, userId);

        return res.status(200).json({
            message: 'Simulação removida com sucesso.',
            id: removida.id
        });
    })
};

module.exports = simulacaoController;
