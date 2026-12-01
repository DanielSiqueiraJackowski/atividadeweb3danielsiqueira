
const cotacaoService = require('../services/cotacaoService');

// CONSULTAR A AWESOMEAPI
const consultarCotacoes = async (req, res) => {
    try {
        const cotacoes = await cotacaoService.consultarCotacoes();

        return res.status(200).json({
            data: cotacoes
        });
    } catch (error) {
        console.error('Erro ao consultar cotações:', error);

        return res.status(502).json({
            err: 'Erro ao consultar a API de moedas'
        });
    }
};

// CONSULTAR E SALVAR NO MYSQL
const salvarCotacoes = async (req, res) => {
    try {
        const cotacoes = await cotacaoService.salvarCotacoes();

        return res.status(201).json({
            message: 'Cotações salvas com sucesso!',
            data: cotacoes
        });
    } catch (error) {
        console.error('Erro ao salvar cotações:', error);

        return res.status(500).json({
            err: 'Erro ao salvar cotações no banco de dados'
        });
    }
};

// LISTAR HISTÓRICO SALVO
const listarHistorico = async (req, res) => {
    try {
        const historico = await cotacaoService.listarHistorico();

        return res.status(200).json({
            data: historico
        });
    } catch (error) {
        console.error('Erro ao consultar histórico:', error);

        return res.status(500).json({
            err: 'Erro ao consultar histórico de cotações'
        });
    }
};

module.exports = {
    consultarCotacoes,
    salvarCotacoes,
    listarHistorico
};
