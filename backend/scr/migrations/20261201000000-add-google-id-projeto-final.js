'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    const cols = await queryInterface.describeTable('Usuario');
    if (!cols.googleId) await queryInterface.addColumn('Usuario', 'googleId', { type: Sequelize.STRING(255), allowNull: true, unique: true });
  },
  async down(queryInterface) { await queryInterface.removeColumn('Usuario', 'googleId'); }
};
