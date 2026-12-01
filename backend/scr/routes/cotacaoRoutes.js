
const express = require('express');

const router = express.Router();

const cotacaoController = require('../controllers/cotacaoController');

// Consultar a API externa
router.get('/', cotacaoController.consultarCotacoes);

// Consultar a API e salvar no MySQL
router.post('/', cotacaoController.salvarCotacoes);

// Consultar os registros armazenados
router.get('/historico', cotacaoController.listarHistorico);

module.exports = router;
