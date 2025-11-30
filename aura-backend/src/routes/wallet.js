const express = require('express');
const router = express.Router();
const axios = require('axios');

const MASUMI_PAYMENT_URL = process.env.MASUMI_PAYMENT_URL || 'http://localhost:3001/api/v1';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'F93A7D1C5E82B4F9D2A6C4E1F87B9A33';

// Get wallet balance
router.get('/balance/:walletAddress', async (req, res) => {
    try {
        const { walletAddress } = req.params;
        const network = req.query.network || 'Preprod';

        // Try to get UTXOs from Masumi
        const response = await axios.get(
            `${MASUMI_PAYMENT_URL}/utxos/?address=${walletAddress}&network=${network}`,
            {
                headers: { 'token': ADMIN_TOKEN },
                timeout: 5000
            }
        );

        if (response.data && response.data.data && response.data.data.utxos) {
            // Calculate total balance from UTXOs
            const totalLovelace = response.data.data.utxos.reduce((sum, utxo) => {
                const lovelace = utxo.amount.find(a => a.unit === 'lovelace' || a.unit === '');
                return sum + (lovelace ? parseInt(lovelace.quantity || lovelace.amount || 0) : 0);
            }, 0);

            const balanceADA = totalLovelace / 1000000;

            return res.json({
                success: true,
                balance: {
                    ada: balanceADA,
                    lovelace: totalLovelace
                },
                walletAddress,
                network
            });
        }

        // No UTXOs found, balance is 0
        return res.json({
            success: true,
            balance: {
                ada: 0,
                lovelace: 0
            },
            walletAddress,
            network
        });

    } catch (error) {
        // Return 0 balance if service is unavailable
        return res.json({
            success: true,
            balance: {
                ada: 0,
                lovelace: 0
            },
            walletAddress: req.params.walletAddress,
            network: req.query.network || 'Preprod',
            note: 'Balance unavailable'
        });
    }
});

module.exports = router;
