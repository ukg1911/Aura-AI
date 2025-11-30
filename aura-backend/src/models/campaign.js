const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Campaign = sequelize.define('Campaign', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    marketerDid: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    adCategory: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    bidAmountADA: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    creativeFile: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'ACTIVE', // ACTIVE, PAUSED, COMPLETED
    },
    budget: {
        type: DataTypes.FLOAT,
        defaultValue: 1000,
    },
    spent: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
    }
});

module.exports = Campaign;
