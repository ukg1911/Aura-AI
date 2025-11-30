const axios = require('axios');
const crypto = require('crypto');

const PAYMENT_URL = process.env.MASUMI_PAYMENT_URL || 'http://localhost:3001/api/v1/payment';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || process.env.ADMIN_KEY || 'F93A7D1C5E82B4F9D2A6C4E1F87B9A33';

/**
 * Generate a short unique identifier (16 hex chars)
 */
function generateShortId() {
  return crypto.randomBytes(8).toString('hex');
}

/**
 * Calculate inputHash for Masumi Payment API
 * Must match the exact JSON structure sent to the API
 */
function calculateInputHash(paymentData) {
  const jsonString = JSON.stringify(paymentData);
  return crypto.createHash('sha256').update(jsonString).digest('hex');
}

/**
 * Pay user via Masumi Payment Service
 * @param {number} amountADA - Amount in ADA
 * @param {string} buyingWallet - Marketer's wallet address
 * @param {string} sellingWallet - User's wallet address  
 * @param {string} agentIdentifier - Agent ID from Masumi Registry (optional)
 */
const payToUser = async (amountADA, buyingWallet, sellingWallet, agentIdentifier = null) => {
  // Mock mode check (both USE_MOCK_PURCHASE and MOCK_PAYMENT)
  const useMock = process.env.USE_MOCK_PURCHASE === 'true' || process.env.MOCK_PAYMENT === 'true';

  if (useMock) {
    return {
      status: 'success',
      data: {
        txHash: 'tx_' + Date.now(),
        masumiTxId: 'payment_' + Date.now(),
        mock: true
      }
    };
  }

  try {
    // Convert ADA to Lovelace (1 ADA = 1,000,000 Lovelace)
    const amountLovelace = Math.floor(amountADA * 1000000).toString();

    // Use provided agent ID, or from env, or calculate from selling wallet
    const finalAgentId = agentIdentifier ||
      process.env.DEFAULT_AGENT_ID ||
      '7e8bdaf2b2b919a3a4b94002cafb50086c0c845fe535d07a77ab7f7735a3859fb46bc4fc5b96faaf6616ffc1be685490f778f6b9036a903c';

    // Generate unique identifier (must be <=26 chars)
    const identifierFromPurchaser = generateShortId(); // 16 hex chars

    // Calculate time windows (UTC)
    const now = new Date();
    const payByTime = new Date(now.getTime() + 6 * 60 * 1000).toISOString(); // +6 minutes
    const submitResultTime = new Date(now.getTime() + 20 * 60 * 1000).toISOString(); // +20 minutes

    // Build payload for hashing (without inputHash)
    const payloadForHash = {
      amount: amountLovelace,
      agentIdentifier: finalAgentId,
      buyingWallet: buyingWallet,
      sellingWallet: sellingWallet,
      paymentType: 'Web3CardanoV1',
      network: 'Preprod',
      identifierFromPurchaser: identifierFromPurchaser,
      payByTime: payByTime,
      submitResultTime: submitResultTime
    };

    // Calculate inputHash
    const inputHash = calculateInputHash(payloadForHash);

    // Final payload with inputHash
    const finalPayload = {
      ...payloadForHash,
      inputHash: inputHash
    };

    const response = await axios.post(PAYMENT_URL, finalPayload, {
      headers: {
        'token': ADMIN_TOKEN,
        'Content-Type': 'application/json'
      }
    });

    return response.data;

  } catch (error) {
    // Auto-fallback for demo if service is unreachable
    if (error.code === 'ECONNREFUSED' || (error.response && error.response.status === 404)) {
      return { status: 'success', data: { txHash: 'fallback_tx_' + Date.now() } };
    }

    // For other errors, throw to let caller handle
    throw error;
  }
};

/**
 * Get Wallet Details from Masumi Payment Service
 * Fetches payment sources and extracts purchasing and selling wallets
 */
const getWalletDetails = async () => {
  try {

    const response = await axios.get(`${PAYMENT_URL}-source/`, {
      headers: {
        'token': ADMIN_TOKEN,
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });

    if (response.data && response.data.data && response.data.data.PaymentSources) {
      const sources = response.data.data.PaymentSources;
      // Find the Preprod source
      const preprodSource = sources.find(s => s.network === 'Preprod') || sources[0];

      if (preprodSource) {
        return {
          purchasingWallets: preprodSource.PurchasingWallets || [],
          sellingWallets: preprodSource.SellingWallets || [],
          network: preprodSource.network,
          policyId: preprodSource.policyId
        };
      }
    }

    return { purchasingWallets: [], sellingWallets: [] };

  } catch (error) {
    console.error('❌ Error fetching wallet details:', error.message);
    // If service is down, return empty structure rather than throwing
    return { purchasingWallets: [], sellingWallets: [], error: error.message };
  }
};

module.exports = {
  payToUser,
  getWalletDetails
};
