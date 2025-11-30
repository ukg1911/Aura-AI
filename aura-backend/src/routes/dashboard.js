const express = require('express');
const router = express.Router();
const { getUserById, getTransactionsByUserId } = require('../services/storage');

// User Stats
router.get('/user/:id/stats', async (req, res) => {
    try {
        const { id } = req.params;

        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const transactions = await getTransactionsByUserId(id);
        const completedTransactions = transactions.filter(t => t.status === 'COMPLETED');

        res.json({
            stats: {
                totalEarnings: user.totalEarnings,
                adsViewed: user.adsViewed,
                transactionCount: transactions.length,
                acceptedOffers: completedTransactions.length,
                pendingTransactions: transactions.filter(t => t.status === 'PENDING').length
            },
            recentTransactions: transactions.slice(0, 10).map(t => ({
                id: t.id,
                amount: t.amountADA,
                status: t.status,
                txHash: t.txHash,
                createdAt: t.createdAt
            }))
        });

    } catch (error) {
        console.error('Error fetching user stats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
