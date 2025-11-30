const express = require('express');
const cors = require('cors');
const { getUserById } = require('./src/services/storage');

const app = express();
const PORT = 3005;

app.use(cors());
app.use(express.json());

// Agent evaluation endpoint for Masumi
app.post('/user-agent/evaluate-offer', async (req, res) => {
    try {
        const { userId, offer } = req.body;

        if (!userId || !offer) {
            return res.status(400).json({
                accepted: false,
                reason: 'Missing userId or offer data'
            });
        }

        // Get user preferences
        const user = await getUserById(userId);
        if (!user) {
            return res.status(404).json({
                accepted: false,
                reason: 'User not found'
            });
        }

        // Simple evaluation logic
        const categoryMatches = user.interests.some(interest =>
            offer.category.toLowerCase().includes(interest.toLowerCase()) ||
            interest.toLowerCase().includes(offer.category.toLowerCase())
        );

        const bidMeetsMin = offer.bidAmount >= user.minBidADA;
        const underDailyLimit = user.adsViewed < user.maxAdsPerDay;

        const accepted = categoryMatches && bidMeetsMin && underDailyLimit;

        return res.json({
            accepted,
            reason: accepted ? 'Offer matches preferences' : 'Offer does not match criteria',
            evaluation: {
                categoryMatches,
                bidMeetsMin,
                underDailyLimit
            }
        });

    } catch (error) {
        return res.status(500).json({
            accepted: false,
            reason: 'Internal server error'
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Aura Agent API' });
});

app.listen(PORT, () => {
    console.log(`✅ Aura Agent API running on port ${PORT}`);
    console.log(`📡 Endpoint: http://localhost:${PORT}/user-agent/evaluate-offer`);
});
