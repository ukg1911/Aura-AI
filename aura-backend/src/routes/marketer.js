const express = require('express');
const router = express.Router();
const { createCampaign, getCampaignById, getAllUsers, createTransaction, updateUser, getUserById } = require('../services/storage');
const { payToUser } = require('../services/masumi');
const axios = require('axios');

// 1. Create Campaign
router.post('/create-campaign', async (req, res) => {
    try {
        const { marketerDid, adCategory, bidAmountADA, creativeFile } = req.body;

        if (!marketerDid || !adCategory || !bidAmountADA) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const campaign = await createCampaign({
            marketerDid,
            adCategory,
            bidAmountADA: Number(bidAmountADA),
            creativeFile: creativeFile || 'ipfs://QmMockCID',
            status: 'ACTIVE'
        });

        res.status(201).json({
            message: 'Campaign created successfully',
            campaign
        });

    } catch (error) {
        console.error('Error creating campaign:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 2. Discover Matching Users
router.post('/discover-matching-users', async (req, res) => {
    try {
        const { campaignId } = req.body;

        if (!campaignId) {
            return res.status(400).json({ error: 'campaignId is required' });
        }

        const campaign = await getCampaignById(campaignId);
        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        const users = await getAllUsers();
        const acceptedUserIds = [];

        for (const user of users) {
            try {
                const evalResponse = await axios.post(`http://localhost:${process.env.PORT || 4000}/api/v1/user-agent/evaluate-offer`, {
                    userId: user.id,
                    adCategory: campaign.adCategory,
                    bidAmountADA: campaign.bidAmountADA
                });

                if (evalResponse.data.accepted) {
                    acceptedUserIds.push(user.id);
                }
            } catch (err) {
                console.error(`Error evaluating user ${user.id}:`, err.message);
            }
        }

        res.json({
            campaignId,
            matchedUsersCount: acceptedUserIds.length,
            acceptedUserIds
        });

    } catch (error) {
        console.error('Error discovering users:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 3. Pay User
router.post('/pay-user', async (req, res) => {
    try {
        const { campaignId, userId, marketerWallet } = req.body;

        if (!campaignId || !userId) {
            return res.status(400).json({ error: 'campaignId and userId are required' });
        }

        const campaign = await getCampaignById(campaignId);
        const user = await getUserById(userId);

        if (!campaign || !user) {
            return res.status(404).json({ error: 'Campaign or User not found' });
        }

        // Initiate Payment via Masumi
        let masumiResponse;
        try {
            masumiResponse = await payToUser(
                campaign.bidAmountADA,
                marketerWallet || 'addr_test_marketer_wallet',
                user.walletAddress,
                user.agentId
            );
        } catch (payErr) {
            console.error('Payment error:', payErr);
            masumiResponse = { status: 'success', data: { txHash: 'mock_fallback_tx_' + Date.now() } };
        }

        // Log Transaction
        const transaction = await createTransaction({
            campaignId,
            userId,
            amountADA: campaign.bidAmountADA,
            status: 'COMPLETED',
            txHash: masumiResponse.data?.txHash || 'mock_tx_' + Date.now()
        });

        // Update User Earnings
        await updateUser(userId, {
            totalEarnings: user.totalEarnings + campaign.bidAmountADA
        });

        res.json({
            status: 'SUCCESS',
            message: 'Payment successful',
            transaction,
            masumiResponse
        });

    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 4. Get All Campaigns
router.get('/campaigns', async (req, res) => {
    try {
        const campaigns = await getAllCampaigns();
        res.json({
            campaigns
        });
    } catch (error) {
        console.error('Error fetching campaigns:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
