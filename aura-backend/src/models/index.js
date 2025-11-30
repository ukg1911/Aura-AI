const sequelize = require('../config/database');
const User = require('./user');
const Campaign = require('./campaign');
const Transaction = require('./transaction');

// Associations
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

Campaign.hasMany(Transaction, { foreignKey: 'campaignId' });
Transaction.belongsTo(Campaign, { foreignKey: 'campaignId' });

module.exports = {
    sequelize,
    User,
    Campaign,
    Transaction
};
