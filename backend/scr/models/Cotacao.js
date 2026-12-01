
const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Cotacao extends Model {}

Cotacao.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },

        codigo: {
            type: DataTypes.STRING(6),
            allowNull: false
        },

        nome: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        compra: {
            type: DataTypes.DECIMAL(15, 6),
            allowNull: false
        },

        venda: {
            type: DataTypes.DECIMAL(15, 6),
            allowNull: false
        },

        dataCotacao: {
            type: DataTypes.DATE,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'Cotacao',
        tableName: 'cotacoes',
        timestamps: true
    }
);

module.exports = Cotacao;
