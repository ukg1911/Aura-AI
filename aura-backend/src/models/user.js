const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    interests: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: [],
    },
    minBidADA: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
    },
    maxAdsPerDay: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
    },
    walletAddress: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    agentId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    totalEarnings: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
    },
    adsViewed: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    }
});

module.exports = User;
