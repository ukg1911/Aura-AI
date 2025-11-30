const express = require('express');
const router = express.Router();
const axios = require('axios');

const { getWalletDetails } = require('../services/masumi');

// GET /api/v1/payment-source/ - Get Masumi payment source details
router.get('/', async (req, res) => {
    try {
        console.log('Fetching payment source details...');

        const walletDetails = await getWalletDetails();

        if (walletDetails.error) {
            // Fallback response if Masumi is unreachable
            if (walletDetails.error.includes('ECONNREFUSED') || walletDetails.error.includes('ETIMEDOUT')) {
                return res.status(503).json({
                    error: 'Masumi payment service unavailable',
                    mock: true,
                    wallets: {
                        purchasing: process.env.PURCHASING_WALLET || 'addr_test_mock_purchasing',
                        selling: process.env.SELLING_WALLET || 'addr_test_mock_selling'
                    }
                });
            }

            return res.status(500).json({
                error: 'Failed to fetch payment source',
                details: walletDetails.error
            });
        }

        res.json({
            status: 'success',
            data: walletDetails
        });

    } catch (error) {
        console.error('Payment source route error:', error.message);
        res.status(500).json({
            error: 'Internal server error',
            details: error.message
        });
    }
});

module.exports = router;
