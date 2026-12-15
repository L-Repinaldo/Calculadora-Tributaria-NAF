const express = require('express');
const router = express.Router();
const parametroController = require('../controllers/parametroController');

/**
 * @swagger
 * /api/profissoes:
 *   get:
 *     summary: Lista todas as profissões disponíveis
 *     tags: [Profissões]
 *     responses:
 *       200:
 *         description: Lista de profissões com indicação de uso do Fator R
 */
router.get('/profissoes', parametroController.listProfissoes);

/**
 * @swagger
 * /api/parametros:
 *   get:
 *     summary: Retorna os parâmetros tributários vigentes
 *     tags: [Parâmetros]
 *     responses:
 *       200:
 *         description: Parâmetros tributários de 2026
 */
router.get('/parametros', parametroController.getParametros);

module.exports = router;
