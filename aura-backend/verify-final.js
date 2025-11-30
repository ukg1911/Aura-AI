const axios = require('axios');

const BASE_URL = 'http://localhost:3005';

// Use the correct wallets from the payment source
const PURCHASING_WALLET = 'addr_test1qrrnl6daadhdhfr7298a7a4uqpsx55qtckklxtt7m7zllefhu306qmcks5vppu30py5hw3lkhfzn9txsp9md0znnlnjqyvn0tq';
const SELLING_WALLET = 'addr_test1qq7csstw9vacekavgmkhekwfqgdf5aqpmhnh2xtatkfv5vnzt2x9hzgt3ctsftr7v74yf6th23zn47fygq97cqg3vxqslvjdkj';

async function runTest() {
    try {
        console.log('--- Starting Aura Backend Final Verification ---');
        console.log('Using Masumi Payment Service wallets:');
        console.log('  Purchasing:', PURCHASING_WALLET.substring(0, 30) + '...');
        console.log('  Selling:', SELLING_WALLET.substring(0, 30) + '...');

        // 1. Create User
        console.log('\n1. Registering User...');
        const userPayload = {
            name: 'Test User',
            email: 'test@example.com',
            interests: ['laptop', 'travel'],
            minBidADA: 5,
            maxAdsPerDay: 10,
            walletAddress: SELLING_WALLET // Use the selling wallet from payment source
        };
        const userRes = await axios.post(`${BASE_URL}/user/register`, userPayload);
        console.log('✅ User Registered:', userRes.data.user.id);
        const userId = userRes.data.user.id;

        // 2. Create Campaign
        console.log('\n2. Creating Campaign...');
        const campaignPayload = {
            marketerDid: 'did:cardano:marketer_123',
            adCategory: 'laptop',
            bidAmountADA: 10,
            creativeFile: 'http://ipfs.io/ipfs/QmTest'
        };
        const campaignRes = await axios.post(`${BASE_URL}/marketer/create-campaign`, campaignPayload);
        console.log('✅ Campaign Created:', campaignRes.data.campaign.id);
        const campaignId = campaignRes.data.campaign.id;

        // 3. Discover Matching Users
        console.log('\n3. Discovering Matching Users...');
        const discoveryRes = await axios.post(`${BASE_URL}/marketer/discover-matching-users`, { campaignId });
        console.log('✅ Discovery Result:', discoveryRes.data);

        if (discoveryRes.data.acceptedUserIds.includes(userId)) {
            console.log('✅ User correctly matched!');
        } else {
            console.error('❌ User NOT matched (Unexpected)');
        }

        // 4. Pay User (with correct purchasing wallet)
        console.log('\n4. Paying User...');
        console.log('   Using Purchasing Wallet:', PURCHASING_WALLET.substring(0, 30) + '...');
        const payRes = await axios.post(`${BASE_URL}/marketer/pay-user`, {
            campaignId,
            userId,
            marketerWallet: PURCHASING_WALLET // Use the purchasing wallet from payment source
        });
        console.log('✅ Payment Result:', payRes.data);

        // Check if it was a real payment or mock
        if (payRes.data.masumiResponse && payRes.data.masumiResponse.status === 'success') {
            if (payRes.data.transaction.txHash.startsWith('mock')) {
                console.log('\n⚠️  Payment used MOCK fallback');
                console.log('   This means the Masumi Payment Service returned an error');
                console.log('   Check server logs for details');
            } else {
                console.log('\n✅ REAL PAYMENT SUCCESSFUL!');
                console.log('   TX Hash:', payRes.data.transaction.txHash);
            }
        }

        // 5. Test Rejection (Gambling)
        console.log('\n5. Testing Gambling Rejection...');
        const gamblingCampaignRes = await axios.post(`${BASE_URL}/marketer/create-campaign`, {
            marketerDid: 'did:cardano:evil_marketer',
            adCategory: 'gambling',
            bidAmountADA: 100,
            creativeFile: '...'
        });
        const gamblingCampaignId = gamblingCampaignRes.data.campaign.id;

        const gamblingDiscovery = await axios.post(`${BASE_URL}/marketer/discover-matching-users`, { campaignId: gamblingCampaignId });
        console.log('✅ Gambling Discovery Result (Should be 0 matches):', gamblingDiscovery.data);

        console.log('\n=== TEST COMPLETE ===');

    } catch (error) {
        if (error.response) {
            console.error('❌ Request Failed:', error.response.status, error.response.data);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

runTest();
