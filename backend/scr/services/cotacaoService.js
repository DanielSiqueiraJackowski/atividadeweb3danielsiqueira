
const Cotacao = require('../models/Cotacao');

const API_URL =
    'https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL';

// Consultar os valores na AwesomeAPI
const consultarCotacoes = async () => {
    const resposta = await fetch(API_URL, {
        signal: AbortSignal.timeout(10000)
    });

    if (!resposta.ok) {
        throw new Error('Erro ao consultar a AwesomeAPI');
    }

    const dados = await resposta.json();

    const moedas = ['USDBRL', 'EURBRL'];

    return moedas.map((codigoMoeda) => {
        const moeda = dados[codigoMoeda];

        if (!moeda) {
            throw new Error(
                `Cotação não encontrada: ${codigoMoeda}`
            );
        }

        const compra = Number(moeda.bid);
        const venda = Number(moeda.ask);
        const timestamp = Number(moeda.timestamp);

        if (
            !Number.isFinite(compra) ||
            !Number.isFinite(venda) ||
            !Number.isFinite(timestamp) ||
            timestamp <= 0
        ) {
            throw new Error('Dados de cotação inválidos');
        }

        return {
            codigo: moeda.code,
            nome: moeda.name,
            compra: compra,
            venda: venda,
            dataCotacao: new Date(timestamp * 1000)
        };
    });
};

// Consultar a API e salvar os resultados no MySQL
const salvarCotacoes = async () => {
    const cotacoes = await consultarCotacoes();

    return await Cotacao.bulkCreate(cotacoes);
};

// Listar as últimas 50 cotações salvas
const listarHistorico = async () => {
    return await Cotacao.findAll({
        order: [['createdAt', 'DESC']],
        limit: 50
    });
};

module.exports = {
    consultarCotacoes,
    salvarCotacoes,
    listarHistorico
};
