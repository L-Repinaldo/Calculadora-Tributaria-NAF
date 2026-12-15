const express = require('express');
const router = express.Router();

const simulacaoController = require('../controllers/simulacaoController');
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');

// Autenticação opcional em todos os endpoints de simulação
router.use(optionalAuthMiddleware);

// POST /api/simulacoes — executa cálculo tributário 2026 e salva simulação
router.post('/', simulacaoController.create);

// GET /api/simulacoes — lista histórico ordenado do mais recente para o mais antigo
router.get('/', simulacaoController.list);

// GET /api/simulacoes/:id — retorna detalhes completos (com memoriaCalculo)
router.get('/:id', simulacaoController.getById);

// DELETE /api/simulacoes/:id — remove simulação pelo id
router.delete('/:id', simulacaoController.remove);

module.exports = router;
