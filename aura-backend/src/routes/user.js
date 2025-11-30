const express = require('express');
const router = express.Router();
const { createUser, updateUser, getUserById } = require('../services/storage');
const { registerAgent } = require('../services/registry');

// 1. API Endpoint: /user/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, interests, minBidADA, maxAdsPerDay, walletAddress } = req.body;

        // Basic Validation
        if (!name || !walletAddress) {
            return res.status(400).json({ error: 'Name and Wallet Address are required' });
        }

        // Filter Gambling/Casino
        const forbidden = ['gambling', 'casino', 'betting'];
        const safeInterests = (interests || []).filter(i => !forbidden.includes(i.toLowerCase()));

        if (safeInterests.length < (interests || []).length) {
            console.log('⚠️ Removed forbidden interests from registration');
        }

        // Register on Masumi Registry
        let agentId = null;
        try {
            const registryResponse = await registerAgent({
                name,
                walletVkey: '',
                interests: safeInterests
            });

            if (registryResponse && registryResponse.data && registryResponse.data.entries) {
                const entry = registryResponse.data.entries[0];
                agentId = entry?.agentIdentifier || null;
            }
        } catch (regErr) {
            console.error('Registry registration failed:', regErr.message);
        }

        // Create User in Database
        const newUser = await createUser({
            name,
            email: email || `user_${Date.now()}@aura.network`,
            interests: safeInterests,
            minBidADA: Number(minBidADA) || 0,
            maxAdsPerDay: Number(maxAdsPerDay) || 10,
            walletAddress,
            agentId
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: newUser
        });

    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 2. API Endpoint: /user/update-preferences
router.post('/update-preferences', async (req, res) => {
    try {
        const { userId, interests, minBidADA, maxAdsPerDay, agentId } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        const user = await getUserById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Filter forbidden interests
        const forbidden = ['gambling', 'casino', 'betting'];
        const safeInterests = (interests || user.interests).filter(i => !forbidden.includes(i.toLowerCase()));

        const updates = {
            interests: safeInterests,
            minBidADA: minBidADA !== undefined ? Number(minBidADA) : user.minBidADA,
            maxAdsPerDay: maxAdsPerDay !== undefined ? Number(maxAdsPerDay) : user.maxAdsPerDay
        };

        // Allow agentId updates if provided
        if (agentId !== undefined) {
            updates.agentId = agentId;
        }

        const updatedUser = await updateUser(userId, updates);

        res.json({
            message: 'Preferences updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Error updating preferences:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 3. API Endpoint: GET /user/:id - Get user data with preferences
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                interests: user.interests,
                minBidADA: user.minBidADA,
                maxAdsPerDay: user.maxAdsPerDay,
                walletAddress: user.walletAddress,
                agentId: user.agentId,
                totalEarnings: user.totalEarnings,
                adsViewed: user.adsViewed
            }
        });

    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
