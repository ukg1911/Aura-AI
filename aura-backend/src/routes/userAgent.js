const express = require('express');
const router = express.Router();
const { getUserById, updateUser } = require('../services/storage');

// User Agent Evaluation Endpoint
router.post('/evaluate-offer', async (req, res) => {
    try {
        const { userId, adCategory, bidAmountADA } = req.body;

        if (!userId || !adCategory || bidAmountADA === undefined) {
            return res.status(400).json({
                error: 'userId, adCategory, and bidAmountADA are required'
            });
        }

        const user = await getUserById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Forbidden Categories
        const forbidden = ['gambling', 'casino', 'betting'];
        if (forbidden.includes(adCategory.toLowerCase())) {
            return res.json({
                accepted: false,
                reason: 'Policy Violation: Forbidden category'
            });
        }

        // Interest Match
        if (!user.interests.includes(adCategory.toLowerCase())) {
            return res.json({
                accepted: false,
                reason: 'Category mismatch'
            });
        }

        // Minimum Bid Check
        if (bidAmountADA < user.minBidADA) {
            return res.json({
                accepted: false,
                reason: `Bid too low (min: ${user.minBidADA} ADA)`
            });
        }

        // Daily Limit Check
        if (user.adsViewed >= user.maxAdsPerDay) {
            return res.json({
                accepted: false,
                reason: 'Daily ad limit reached'
            });
        }

        // ACCEPT
        // Increment ads viewed
        await updateUser(userId, {
            adsViewed: user.adsViewed + 1
        });

        res.json({
            accepted: true,
            reason: 'Match found'
        });

    } catch (error) {
        console.error('Error evaluating offer:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
