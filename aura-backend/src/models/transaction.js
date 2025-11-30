const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    campaignId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    amountADA: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'PENDING', // PENDING, COMPLETED, FAILED
    },
    txHash: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    masumiTxId: {
        type: DataTypes.STRING,
        allowNull: true,
    }
});

module.exports = Transaction;
