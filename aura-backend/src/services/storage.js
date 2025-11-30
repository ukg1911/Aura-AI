const { User, Campaign, Transaction } = require('../models');

// --- User Operations ---

const createUser = async (userData) => {
  return await User.create(userData);
};

const getUserById = async (id) => {
  return await User.findByPk(id);
};

const updateUser = async (id, updates) => {
  const user = await User.findByPk(id);
  if (!user) return null;
  return await user.update(updates);
};

const getAllUsers = async () => {
  return await User.findAll();
};

// --- Campaign Operations ---

const createCampaign = async (campaignData) => {
  return await Campaign.create(campaignData);
};

const getCampaignById = async (id) => {
  return await Campaign.findByPk(id);
};

const getAllCampaigns = async () => {
  return await Campaign.findAll();
};

// --- Transaction Operations ---

const createTransaction = async (txData) => {
  return await Transaction.create(txData);
};

const getTransactionsByUserId = async (userId) => {
  return await Transaction.findAll({ where: { userId } });
};

const getTransactionsByCampaignId = async (campaignId) => {
  return await Transaction.findAll({ where: { campaignId } });
};

module.exports = {
  // Users
  createUser,
  getUserById,
  updateUser,
  getAllUsers,

  // Campaigns
  createCampaign,
  getCampaignById,
  getAllCampaigns,

  // Transactions
  createTransaction,
  getTransactionsByUserId,
  getTransactionsByCampaignId
};
