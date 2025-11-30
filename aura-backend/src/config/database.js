const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('aura_db', 'aura_user', 'aura_password', {
    host: 'localhost',
    port: 5440,
    dialect: 'postgres',
    logging: false,
});

module.exports = sequelize;
