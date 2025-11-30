const express = require('express');
const router = express.Router();
const { users, ads } = require('../services/storage');
const { payToAgent } = require('../services/masumi');
const { executeAgent } = require('../services/agent');
const { v4: uuidv4 } = require('uuid'); // I'll need to install uuid or just use Math.random

// Helper to generate ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Advertiser Request Endpoint
router.post('/request', async (req, res) => {
    const { category, title, priceOffered, targetInterests, advertiserWallet, targetUserId } = req.body;

    if (!category || !title || !priceOffered || !advertiserWallet) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // 1. Find User
    let user;
    if (targetUserId) {
        user = users.find(u => u.id === targetUserId);
        if (!user) return res.status(404).json({ error: 'Target user not found' });
    } else {
        // Simple matching: Find first user who matches criteria
        user = users.find(u => {
            // Check blocked categories
            if (u.blockedCategories.includes(category)) return false;
            // Check min price
            if (priceOffered < u.minPriceADA) return false;
            // Check interests (optional: at least one match?)
            // For now, let's say if targetInterests are provided, user must have at least one
            if (targetInterests && targetInterests.length > 0) {
                const hasInterest = targetInterests.some(i => u.interests.includes(i));
                if (!hasInterest) return false;
            }
            return true;
        });
    }

    if (!user) {
        return res.status(404).json({ error: 'No matching user found for this ad' });
    }

    // Create Ad Record
    const adId = generateId();
    const adRecord = {
        id: adId,
        advertiserWallet,
        userId: user.id,
        adData: { category, title, priceOffered },
        status: 'PENDING',
        createdAt: new Date()
    };
    ads.push(adRecord);

    try {
        // 2. Process Payment (Masumi)
        // Assuming priceOffered is in ADA, convert to Lovelace? Or assume input is Lovelace?
        // Prompt says "priceOffered: 60". Usually ADA. 1 ADA = 1,000,000 Lovelace.
        // But Step 5 says "amount (priceOffered in Lovelace)".
        // I will assume input is ADA and convert to Lovelace for safety, or just pass through if it's large.
        // Let's assume input is ADA for user friendliness.
        const amountLovelace = priceOffered * 1000000;

        // We need buying wallet (Advertiser) and selling wallet (User/Agent).
        // The prompt says "buying wallet" and "selling wallet" are needed for Masumi.
        // User profile has `walletAddress`.
        // Advertiser request has `advertiserWallet`.

        // NOTE: In a real Masumi setup, we might need the private keys or a custodial wallet to sign transactions.
        // The prompt says "You already have: Payment source, Purchasing wallet, Selling wallet".
        // And "Your backend will call Masumi payment service ... With: buying wallet, selling wallet".
        // I'll use the values provided.

        await payToAgent(amountLovelace, user.agentIdentifier, advertiserWallet, user.walletAddress);

        // Update status
        adRecord.status = 'PAID';

        // 3. Execute Agent
        const agentResult = await executeAgent({
            userId: user.id,
            adData: { category, title, priceOffered }
        });

        adRecord.status = 'DELIVERED';
        adRecord.output = agentResult.output;

        // Update User Earnings
        user.earnings = (user.earnings || 0) + priceOffered;

        res.json({
            status: 'ACCEPTED',
            delivered: true,
            userEarned: priceOffered,
            output: agentResult.output,
            adId: adId
        });

    } catch (error) {
        console.error('Ad Processing Error:', error);
        adRecord.status = 'FAILED';
        adRecord.error = error.message;
        res.status(500).json({ error: 'Ad processing failed', details: error.message });
    }
});

// Check Ad Status
router.get('/status/:id', (req, res) => {
    const ad = ads.find(a => a.id === req.params.id);
    if (!ad) return res.status(404).json({ error: 'Ad not found' });
    res.json(ad);
});

module.exports = router;
