const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// POST /api/v1/_mock/purchase - Mock purchase endpoint when Masumi fails
router.post('/purchase', async (req, res) => {
    try {
        const { amount, buyingWallet, sellingWallet, agentIdentifier } = req.body;

        console.log('⚠️ MOCK PURCHASE requested:', req.body);

        if (!amount || !buyingWallet || !sellingWallet) {
            return res.status(400).json({
                error: 'Missing required fields: amount, buyingWallet, sellingWallet'
            });
        }

        // Generate mock transaction hash
        const mockTxHash = 'mock_' + crypto.randomBytes(16).toString('hex');
        const mockMasumiId = 'masumi_mock_' + crypto.randomBytes(8).toString('hex');

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 500));

        res.json({
            success: true,
            mock: true,
            data: {
                txHash: mockTxHash,
                masumiTxId: mockMasumiId,
                status: 'confirmed',
                amount: amount,
                buyingWallet: buyingWallet,
                sellingWallet: sellingWallet,
                agentIdentifier: agentIdentifier,
                timestamp: new Date().toISOString(),
                network: 'Preprod',
                message: 'This is a mock transaction for testing purposes'
            }
        });

    } catch (error) {
        console.error('Mock purchase error:', error);
        res.status(500).json({
            error: 'Mock purchase failed',
            details: error.message
        });
    }
});

module.exports = router;
