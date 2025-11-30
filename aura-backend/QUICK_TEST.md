# Quick Test Script for Real Masumi Payment

This script tests the payment integration with the actual Masumi Payment Service.

## Your Payment Source Details

From `curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" http://localhost:3001/api/v1/payment-source/ | jq`:

- **Payment Source ID**: `cmikesuhh0003pfc42n5ihy2d`
- **Network**: `Preprod`
- **Policy ID**: `7e8bdaf2b2b919a3a4b94002cafb50086c0c845fe535d07a77ab7f77`
- **Smart Contract**: `addr_test1wz7j4kmg2cs7yf92uat3ed4a3u97kr7axxr4avaz0lhwdsqukgwfm`

### Wallets Created by Seeding

**Purchasing Wallet** (Marketer pays from here):
```
addr_test1qrrnl6daadhdhfr7298a7a4uqpsx55qtckklxtt7m7zllefhu306qmcks5vppu30py5hw3lkhfzn9txsp9md0znnlnjqyvn0tq
```

**Selling Wallet** (User receives here):
```
addr_test1qq7csstw9vacekavgmkhekwfqgdf5aqpmhnh2xtatkfv5vnzt2x9hzgt3ctsftr7v74yf6th23zn47fygq97cqg3vxqslvjdkj
```

## Test Payment Directly

```bash
# Set variables
BUYING="addr_test1qrrnl6daadhdhfr7298a7a4uqpsx55qtckklxtt7m7zllefhu306qmcks5vppu30py5hw3lkhfzn9txsp9md0znnlnjqyvn0tq"
SELLING="addr_test1qq7csstw9vacekavgmkhekwfqgdf5aqpmhnh2xtatkfv5vnzt2x9hzgt3ctsftr7v74yf6th23zn47fygq97cqg3vxqslvjdkj"
AGENT_ID="7e8bdaf2b2b919a3a4b94002cafb50086c0c845fe535d07a77ab7f775fd5fc0d2e20e211b5ed432c9fcde239c4c53aa408ced48999bd4d7c978b69cb"
AMOUNT="5000000"  # 5 ADA in Lovelace
NETWORK="Preprod"
API_TOKEN="F93A7D1C5E82B4F9D2A6C4E1F87B9A33"

# Generate identifier
IDENTIFIER=$(openssl rand -hex 8)

# Calculate times
PAY_BY=$(date -u -d "+6 minutes" +"%Y-%m-%dT%H:%M:%SZ")
SUBMIT_RESULT=$(date -u -d "+20 minutes" +"%Y-%m-%dT%H:%M:%SZ")

# Build JSON for hash
JSON_FOR_HASH=$(jq -c -n \
  --arg amount "$AMOUNT" \
  --arg agent "$AGENT_ID" \
  --arg buying "$BUYING" \
  --arg selling "$SELLING" \
  --arg network "$NETWORK" \
  --arg id "$IDENTIFIER" \
  --arg pay "$PAY_BY" \
  --arg submit "$SUBMIT_RESULT" \
'{
   amount: $amount,
   agentIdentifier: $agent,
   buyingWallet: $buying,
   sellingWallet: $selling,
   paymentType: "Web3CardanoV1",
   network: $network,
   identifierFromPurchaser: $id,
   payByTime: $pay,
   submitResultTime: $submit
}')

# Calculate hash
INPUT_HASH=$(echo -n "$JSON_FOR_HASH" | sha256sum | awk '{print $1}')

# Add hash to payload
FINAL_JSON=$(jq -c ". + {inputHash:\"$INPUT_HASH\"}" <<< "$JSON_FOR_HASH")

# Make request
curl -s -X POST "http://localhost:3001/api/v1/payment" \
  -H "token:$API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "$FINAL_JSON" | jq
```

## Expected Response

If successful:
```json
{
  "status": "success",
  "data": {
    "id": "...",
    "status": "PENDING",
    ...
  }
}
```

## Test Your Backend

```bash
cd /home/aaditya/backend-hack/aura-backend
npm start

# In another terminal
node verify-final.js
```

The backend will now use the correct wallets from your `.env` file.
