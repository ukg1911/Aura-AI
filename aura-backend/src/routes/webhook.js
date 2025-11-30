const express = require('express');
const router = express.Router();
const { Transaction, User, Campaign } = require('../models');
const { Op } = require('sequelize');

// POST /api/v1/webhook/purchase - Handle Masumi purchase confirmations
router.post('/purchase', async (req, res) => {
    try {
        const { txHash, masumiTxId, status, amount, metadata } = req.body;

        console.log('Received webhook from Masumi:', req.body);

        // Find transaction by masumiTxId or txHash
        const transaction = await Transaction.findOne({
            where: {
                [Op.or]: [
                    { masumiTxId: masumiTxId },
                    { txHash: txHash }
                ]
            }
        });

        if (!transaction) {
            console.warn('Transaction not found for webhook:', { txHash, masumiTxId });
            return res.status(404).json({
                error: 'Transaction not found',
                received: true  // Still acknowledge receipt
            });
        }

        // Update transaction status based on webhook
        const newStatus = status === 'confirmed' ? 'COMPLETED' :
                         status === 'failed' ? 'FAILED' :
                         'PENDING';

        await transaction.update({
            status: newStatus,
            txHash: txHash || transaction.txHash,
            masumiTxId: masumiTxId || transaction.masumiTxId
        });

        // If payment failed, revert user earnings
        if (newStatus === 'FAILED') {
            const user = await User.findByPk(transaction.userId);
            const campaign = await Campaign.findByPk(transaction.campaignId);

            if (user) {
                await user.update({
                    totalEarnings: Math.max(0, user.totalEarnings - transaction.amountADA),
                    adsViewed: Math.max(0, user.adsViewed - 1)
                });
            }

            if (campaign) {
                await campaign.update({
                    spent: Math.max(0, campaign.spent - transaction.amountADA)
                });
            }
        }

        res.json({
            success: true,
            message: 'Webhook processed',
            transactionId: transaction.id,
            status: newStatus
        });

    } catch (error) {
        console.error('Webhook processing error:', error);
        res.status(500).json({
            error: 'Webhook processing failed',
            details: error.message
        });
    }
});

module.exports = router;
