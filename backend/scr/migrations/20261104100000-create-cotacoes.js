
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('cotacoes', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            codigo: {
                type: Sequelize.STRING(6),
                allowNull: false
            },

            nome: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            compra: {
                type: Sequelize.DECIMAL(15, 6),
                allowNull: false
            },

            venda: {
                type: Sequelize.DECIMAL(15, 6),
                allowNull: false
            },

            dataCotacao: {
                type: Sequelize.DATE,
                allowNull: false
            },

            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('cotacoes');
    }
};
