const axios = require('axios');

const PAYMENT_URL = 'http://localhost:3001/api/v1/payment';
const ADMIN_TOKEN = 'F93A7D1C5E82B4F9D2A6C4E1F87B9A33';

async function debugMasumi() {
    try {
        console.log('Fetching Payment Sources...');
        const sourceRes = await axios.get(`${PAYMENT_URL}-source/`, {
            headers: { 'token': ADMIN_TOKEN }
        });

        const sources = sourceRes.data.data.PaymentSources;
        console.log('Payment Sources:', JSON.stringify(sources, null, 2));

        if (sources.length > 0) {
            const sellingWallets = sources[0].SellingWallets;
            console.log('\nSelling Wallets:', sellingWallets);

            // Try to get wallet details for the first selling wallet
            if (sellingWallets.length > 0) {
                const walletId = sellingWallets[0].id; // Assuming it has an ID
                // Or maybe the wallet itself has the vkey?
            }
        }

        console.log('\nTesting GET /registry/wallet ...');
        try {
            // Try with wallet address
            const walletAddr = "addr_test1qq7csstw9vacekavgmkhekwfqgdf5aqpmhnh2xtatkfv5vnzt2x9hzgt3ctsftr7v74yf6th23zn47fygq97cqg3vxqslvjdkj";
            const regRes = await axios.get(`http://localhost:3000/api/v1/registry/wallet?walletAddress=${walletAddr}`, {
                headers: { 'token': ADMIN_TOKEN }
            });
            console.log('GET /registry/wallet Response:', JSON.stringify(regRes.data, null, 2));
        } catch (e) {
            console.log('GET /registry/wallet failed:', e.message);
            if (e.response) console.log(e.response.data);
        }

        console.log('\nFetching Wallets (Admin)...');
        // Try to list wallets if possible, or query specific ones
        // The API docs say GET /wallet/ requires id and walletType

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) console.error(error.response.data);
    }
}

debugMasumi();
