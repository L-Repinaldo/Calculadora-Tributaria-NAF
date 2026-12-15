const express = require('express');
const router = express.Router();

const simulacaoController = require('../controllers/simulacaoController');
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');

// Autenticação opcional em todos os endpoints de simulação
router.use(optionalAuthMiddleware);

/**
 * @swagger
 * /api/simulacoes:
 *   post:
 *     summary: Executa o cálculo tributário comparativo (PF vs PJ) e salva a simulação
 *     description: Recebe os dados da simulação, calcula os impostos de PF e PJ considerando o Fator R (para médico/dentista), e salva no banco de dados.
 *     tags: [Simulações]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tipoProfissao
 *               - faturamento
 *               - custos
 *             properties:
 *               tipoProfissao:
 *                 type: string
 *                 description: ID da profissão (psicologo, arquiteto, advogado, medico, dentista)
 *                 example: "medico"
 *               faturamento:
 *                 type: number
 *                 description: Faturamento/renda mensal em reais (máximo 15000)
 *                 example: 8000
 *               custos:
 *                 type: number
 *                 description: Custos mensais dedutíveis (Livro Caixa)
 *                 example: 1200
 *               proLabore:
 *                 type: number
 *                 description: Folha de pagamento/pró-labore (obrigatório apenas para médico e dentista - Fator R)
 *                 example: 2500
 *     responses:
 *       201:
 *         description: Simulação criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 tipoProfissao:
 *                   type: string
 *                   example: "medico"
 *                 faturamento:
 *                   type: number
 *                   example: 8000
 *                 custos:
 *                   type: number
 *                   example: 1200
 *                 impostoPF:
 *                   type: number
 *                   description: Valor do imposto no regime PF
 *                   example: 1250.50
 *                 impostoPJ:
 *                   type: number
 *                   description: Valor do imposto no regime PJ
 *                   example: 640.00
 *                 melhorOpcao:
 *                   type: string
 *                   example: "PJ"
 *                 economiaMensal:
 *                   type: number
 *                   example: 610.50
 *                 fatorR:
 *                   type: number
 *                   description: Fator R calculado (apenas para médico/dentista)
 *                   example: 0.3125
 *                 anexoAplicado:
 *                   type: string
 *                   description: Anexo do Simples Nacional aplicado (III ou V)
 *                   example: "Anexo III"
 *                 memoriaCalculo:
 *                   type: object
 *                   description: Detalhamento completo do cálculo
 *       400:
 *         description: Dados inválidos (renda fora do limite, custos negativos, profissão inexistente, falta pró-labore para médico/dentista)
 *       500:
 *         description: Erro interno do servidor
 */
router.post('/', simulacaoController.create);

/**
 * @swagger
 * /api/simulacoes:
 *   get:
 *     summary: Lista todas as simulações do usuário autenticado
 *     description: Retorna o histórico de simulações ordenado do mais recente para o mais antigo. Se não houver autenticação, retorna lista vazia.
 *     tags: [Simulações]
 *     responses:
 *       200:
 *         description: Lista de simulações
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   tipoProfissao:
 *                     type: string
 *                   faturamento:
 *                     type: number
 *                   custos:
 *                     type: number
 *                   impostoPF:
 *                     type: number
 *                   impostoPJ:
 *                     type: number
 *                   melhorOpcao:
 *                     type: string
 *                   economiaMensal:
 *                     type: number
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       200:
 *         description: Lista vazia (usuário não autenticado ou sem simulações)
 */
router.get('/', simulacaoController.list);

/**
 * @swagger
 * /api/simulacoes/{id}:
 *   get:
 *     summary: Retorna os detalhes completos de uma simulação específica
 *     description: Inclui a memória de cálculo detalhada com todas as bases e alíquotas aplicadas.
 *     tags: [Simulações]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da simulação
 *         example: 1
 *     responses:
 *       200:
 *         description: Simulação encontrada com detalhes completos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 tipoProfissao:
 *                   type: string
 *                 faturamento:
 *                   type: number
 *                 custos:
 *                   type: number
 *                 proLabore:
 *                   type: number
 *                   nullable: true
 *                 impostoPF:
 *                   type: number
 *                 impostoPJ:
 *                   type: number
 *                 melhorOpcao:
 *                   type: string
 *                 economiaMensal:
 *                   type: number
 *                 fatorR:
 *                   type: number
 *                   nullable: true
 *                 anexoAplicado:
 *                   type: string
 *                   nullable: true
 *                 memoriaCalculo:
 *                   type: object
 *                   description: Detalhamento completo do cálculo (bases, alíquotas, faixas)
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Simulação não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/:id', simulacaoController.getById);

/**
 * @swagger
 * /api/simulacoes/{id}:
 *   delete:
 *     summary: Remove uma simulação do histórico
 *     description: Exclui permanentemente a simulação do banco de dados.
 *     tags: [Simulações]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da simulação a ser removida
 *         example: 1
 *     responses:
 *       200:
 *         description: Simulação removida com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Simulação removida com sucesso"
 *       404:
 *         description: Simulação não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.delete('/:id', simulacaoController.remove);

module.exports = router;
