const crypto = require('crypto');

// From your payment source
const POLICY_ID = '7e8bdaf2b2b919a3a4b94002cafb50086c0c845fe535d07a77ab7f77';
const SELLING_WALLET_VKEY = '3d88416e2b3b8cdbac46ed7cd9c9021a9a7401dde775197d5d92ca32';

// Calculate agent identifier
// Agent ID = policyId + hash(walletVkey)
const vkeyHash = crypto.createHash('blake2b512').update(Buffer.from(SELLING_WALLET_VKEY, 'hex')).digest('hex').substring(0, 56);
const agentIdentifier = POLICY_ID + vkeyHash;

console.log('=== Agent Identifier Calculation ===');
console.log('Policy ID:', POLICY_ID);
console.log('Selling Wallet VKey:', SELLING_WALLET_VKEY);
console.log('VKey Hash (blake2b, first 56 chars):', vkeyHash);
console.log('\n✅ CORRECT Agent Identifier:');
console.log(agentIdentifier);
console.log('\nUse this in your .env file as DEFAULT_AGENT_ID');
