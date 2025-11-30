const express = require('express');
const router = express.Router();
const { Campaign, Transaction, User } = require('../models');
const { payToUser } = require('../services/masumi');
const { Op } = require('sequelize');

// GET /api/v1/offers - List all offers/campaigns with optional filters
router.get('/', async (req, res) => {
    try {
        const { category, minBid, maxBid, status } = req.query;

        const where = {};
        if (category) where.adCategory = category;
        if (minBid) where.bidAmountADA = { [Op.gte]: parseFloat(minBid) };
        if (maxBid) where.bidAmountADA = { ...where.bidAmountADA, [Op.lte]: parseFloat(maxBid) };
        if (status) where.status = status;
        else where.status = 'ACTIVE'; // Default to active only

        const offers = await Campaign.findAll({ where, order: [['createdAt', 'DESC']] });

        res.json({
            success: true,
            count: offers.length,
            offers: offers.map(campaign => ({
                id: campaign.id,
                title: campaign.creativeFile || `${campaign.adCategory} Campaign`,
                price: campaign.bidAmountADA,
                token: 'ADA',
                status: campaign.status === 'ACTIVE' ? 'open' : campaign.status.toLowerCase(),
                created_at: campaign.createdAt,
                metadata: {
                    interest: campaign.adCategory,
                    description: campaign.creativeFile,
                    targetAudience: [campaign.adCategory],
                    marketerDid: campaign.marketerDid,
                    budget: campaign.budget,
                    spent: campaign.spent
                },
                // Keep backward compatibility
                category: campaign.adCategory,
                bidAmount: campaign.bidAmountADA,
                creativeFile: campaign.creativeFile,
                marketerDid: campaign.marketerDid
            }))
        });
    } catch (error) {
        console.error('Error fetching offers:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/v1/offers - Create new offer/campaign
router.post('/', async (req, res) => {
    try {
        const { marketerDid, category, bidAmount, creativeFile, budget } = req.body;

        if (!marketerDid || !category || !bidAmount) {
            return res.status(400).json({
                error: 'Missing required fields: marketerDid, category, bidAmount'
            });
        }

        const campaign = await Campaign.create({
            marketerDid,
            adCategory: category,
            bidAmountADA: parseFloat(bidAmount),
            creativeFile: creativeFile || 'ipfs://QmMockCID',
            status: 'ACTIVE',
            budget: budget || 1000,
            spent: 0
        });

        res.status(201).json({
            success: true,
            message: 'Offer created successfully',
            offer: {
                id: campaign.id,
                title: campaign.creativeFile || `${campaign.adCategory} Campaign`,
                price: campaign.bidAmountADA,
                token: 'ADA',
                status: 'open',
                created_at: campaign.createdAt,
                metadata: {
                    interest: campaign.adCategory,
                    description: campaign.creativeFile,
                    targetAudience: [campaign.adCategory],
                    marketerDid: campaign.marketerDid,
                    budget: campaign.budget,
                    spent: campaign.spent
                },
                // Keep backward compatibility
                category: campaign.adCategory,
                bidAmount: campaign.bidAmountADA,
                marketerDid: campaign.marketerDid
            }
        });
    } catch (error) {
        console.error('Error creating offer:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/v1/offers/:id/accept - User accepts offer and triggers Masumi payment
router.post('/:id/accept', async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, userWallet } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        // Get campaign and user
        const campaign = await Campaign.findByPk(id);
        if (!campaign) {
            return res.status(404).json({ error: 'Offer not found' });
        }

        if (campaign.status !== 'ACTIVE') {
            return res.status(400).json({ error: 'Offer is not active' });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if user already accepted this campaign
        const existingTx = await Transaction.findOne({
            where: { campaignId: id, userId: userId }
        });

        if (existingTx) {
            return res.status(400).json({
                error: 'User already accepted this offer',
                transactionId: existingTx.id
            });
        }

        // Validate user preferences (Digital Bodyguard logic)
        const forbidden = ['gambling', 'casino', 'betting'];
        if (forbidden.includes(campaign.adCategory.toLowerCase())) {
            return res.status(403).json({
                error: 'Policy violation: Forbidden category'
            });
        }

        // Case-insensitive category matching with partial match support
        const campaignCategory = campaign.adCategory.toLowerCase();
        const userInterestsLower = user.interests.map(i => i.toLowerCase());
        const categoryMatches = userInterestsLower.some(interest =>
            campaignCategory.includes(interest) || interest.includes(campaignCategory)
        );

        if (!categoryMatches) {
            return res.status(400).json({
                error: 'Category does not match user interests'
            });
        }

        if (campaign.bidAmountADA < user.minBidADA) {
            return res.status(400).json({
                error: `Bid too low (minimum: ${user.minBidADA} ADA)`
            });
        }

        if (user.adsViewed >= user.maxAdsPerDay) {
            return res.status(400).json({
                error: 'Daily ad limit reached'
            });
        }

        // Create pending transaction
        const transaction = await Transaction.create({
            campaignId: id,
            userId: userId,
            amountADA: campaign.bidAmountADA,
            status: 'PENDING',
            txHash: null,
            masumiTxId: null
        });

        // Trigger Masumi payment (or mock)
        const useMock = process.env.USE_MOCK_PURCHASE === 'true';
        let paymentResult;

        try {
            if (useMock) {
                // Mock payment
                paymentResult = {
                    status: 'success',
                    data: {
                        txHash: 'mock_tx_' + Date.now(),
                        masumiTxId: 'masumi_mock_' + transaction.id
                    }
                };
                console.log('⚠️ Using MOCK payment mode');
            } else {
                // Real Masumi payment
                paymentResult = await payToUser(
                    campaign.bidAmountADA,
                    process.env.PURCHASING_WALLET || 'addr_test_purchasing',
                    user.walletAddress || userWallet,
                    user.agentId
                );
            }

            // Update transaction with payment info
            await transaction.update({
                status: 'COMPLETED',
                txHash: paymentResult.data?.txHash || 'mock_tx',
                masumiTxId: paymentResult.data?.masumiTxId || paymentResult.data?.txHash
            });

            // Update user earnings and ad count
            await user.update({
                totalEarnings: user.totalEarnings + campaign.bidAmountADA,
                adsViewed: user.adsViewed + 1
            });

            // Update campaign spent
            await campaign.update({
                spent: campaign.spent + campaign.bidAmountADA
            });

            res.json({
                success: true,
                message: 'Offer accepted and payment initiated',
                transaction: {
                    id: transaction.id,
                    amount: transaction.amountADA,
                    status: transaction.status,
                    txHash: transaction.txHash,
                    masumiTxId: transaction.masumiTxId
                },
                userEarnings: user.totalEarnings,
                mock: useMock
            });

        } catch (paymentError) {
            console.error('Payment failed:', paymentError);

            // Update transaction to failed
            await transaction.update({
                status: 'FAILED'
            });

            res.status(500).json({
                error: 'Payment processing failed',
                details: paymentError.message,
                transactionId: transaction.id
            });
        }

    } catch (error) {
        console.error('Error accepting offer:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
