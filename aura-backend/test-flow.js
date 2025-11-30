const axios = require('axios');

const BASE_URL = 'http://localhost:3005';

async function runTest() {
    try {
        console.log('--- Starting Aura Backend Test Flow ---');

        // 1. Create User
        console.log('\n1. Creating User Profile...');
        const userPayload = {
            id: 'user_123',
            interests: ['laptops', 'tech'],
            minPriceADA: 50,
            blockedCategories: ['gambling'],
            walletAddress: 'addr_test_user_wallet',
            agentIdentifier: 'agent_masumi_id_123'
        };
        await axios.post(`${BASE_URL}/user/profile`, userPayload);
        console.log('✅ User Created');

        // 2. Submit Ad Request
        console.log('\n2. Submitting Ad Request...');
        const adPayload = {
            category: 'laptops',
            title: 'Super Fast Laptop',
            priceOffered: 60,
            targetInterests: ['laptops'],
            advertiserWallet: 'addr_test_advertiser_wallet'
        };

        // Note: This might fail if Masumi/Agent services are not actually running locally.
        // But we want to see if it hits the endpoint and tries to process.
        const adResponse = await axios.post(`${BASE_URL}/ads/request`, adPayload);
        console.log('✅ Ad Response:', adResponse.data);

        // 3. Check Dashboard
        console.log('\n3. Checking User Dashboard...');
        const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/user/user_123/stats`);
        console.log('✅ User Stats:', dashboardResponse.data);

    } catch (error) {
        if (error.response) {
            console.error('❌ Request Failed:', error.response.status, error.response.data);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

runTest();
