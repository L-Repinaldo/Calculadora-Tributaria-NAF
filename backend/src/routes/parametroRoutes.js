const express = require('express');
const router = express.Router();
const parametroController = require('../controllers/parametroController');

router.get('/profissoes', parametroController.listProfissoes);
router.get('/parametros', parametroController.getParametros);

module.exports = router;