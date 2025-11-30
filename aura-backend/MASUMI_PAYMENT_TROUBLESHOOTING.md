# Masumi Payment Integration - Troubleshooting Guide

## ⚠️ CRITICAL ISSUE IDENTIFIED

Your Masumi Payment Service database is **EMPTY**. This is why payments are failing.

## Problem Analysis

Based on your terminal output, I found:

1. **Empty Payment Source Database**:
   ```sql
   SELECT * FROM "PaymentSource"; -- Returns 0 rows
   SELECT * FROM "WalletBase"; -- Returns 0 rows  
   SELECT * FROM "PaymentSourceIdentifiers"; -- Returns 0 rows
   ```

2. **Blockfrost API Key Issues**:
   - Old key in database: `preprodeGlFmuzYFocd7tPuW7cyXRPQJEhkko5c` (over limit)
   - You updated it to: `preprodbtY1TeOBRHThbfxhdLdw5xLzyLK329AT` (working)
   - But the payment service needs to be **restarted** to pick up the new key

3. **Missing Agent Registration**:
   - Error: "Agent identifier not found in selling wallets"
   - This means the agent ID you're using isn't registered in the payment service

## Solution Steps

### Step 1: Restart Masumi Services with Fresh Database

```bash
cd /path/to/your/docker-compose-directory

# Stop all services
docker-compose down

# Remove old volumes (THIS WILL DELETE ALL DATA)
docker volume rm masumi_postgres_data_payment
docker volume rm masumi_postgres_data_registry

# Start services fresh
docker-compose up -d

# Wait for services to be healthy (check logs)
docker logs -f masumi-payment-service
```

### Step 2: Verify Blockfrost API Key in .env

Make sure your docker-compose `.env` file has:

```env
BLOCKFROST_API_KEY_PREPROD=preprodbtY1TeOBRHThbfxhdLdw5xLzyLK329AT
ADMIN_KEY=F93A7D1C5E82B4F9D2A6C4E1F87B9A33
ENCRYPTION_KEY=f6418c048feb57e18d4e4abe4dbeffa2
```

### Step 3: Verify Payment Source Was Created

After restart, check:

```bash
docker exec -it masumi-postgres-payment psql -U postgres -d postgres \
  -c 'SELECT id, "network", "policyId", "smartContractAddress" FROM "PaymentSource";'
```

You should see at least one row with:
- network: `Preprod`
- policyId: (some hex string)
- smartContractAddress: `addr_test1...`

### Step 4: Check Wallets Were Created

```bash
docker exec -it masumi-postgres-payment psql -U postgres -d postgres \
  -c 'SELECT id, "walletAddress" FROM "WalletBase";'
```

You should see purchasing and selling wallets.

### Step 5: Get the Correct Agent Identifier

The agent identifier must match one registered in the payment service. To find valid ones:

```bash
# Check registry entries
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3000/api/v1/registry-entry/ | jq '.data.entries[].agentIdentifier'
```

Pick one of these agent IDs and use it in your backend.

## Updated Backend Code

I've already updated `/home/aaditya/backend-hack/aura-backend/src/services/masumi.js` to:

1. ✅ Use correct endpoint: `/api/v1/payment` (not `/pay`)
2. ✅ Include all required fields:
   - `amount` (in Lovelace)
   - `agentIdentifier`
   - `buyingWallet`
   - `sellingWallet`
   - `paymentType: "Web3CardanoV1"`
   - `network: "Preprod"`
   - `identifierFromPurchaser` (16 hex chars)
   - `payByTime` (UTC, +6 minutes)
   - `submitResultTime` (UTC, +20 minutes)
   - `inputHash` (SHA256 of the above JSON)

3. ✅ Calculate `inputHash` correctly using crypto.createHash

## Testing After Fix

### Test 1: Check Payment Service Health

```bash
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3001/api/v1/health | jq
```

Expected: `{"status":"success","data":{"status":"ok"}}`

### Test 2: Check Payment Sources

```bash
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3001/api/v1/payment-source/ | jq
```

Expected: At least one payment source with Preprod network

### Test 3: Test Your Backend

```bash
# Restart your backend
cd /home/aaditya/backend-hack/aura-backend
npm start

# In another terminal, run the verification
node verify-final.js
```

## Common Errors & Solutions

### Error: "Agent identifier not found in selling wallets"

**Cause**: The agent ID you're using isn't registered in the payment service.

**Solution**: 
1. Get a valid agent ID from the registry (see Step 5 above)
2. OR register a new agent in the payment service
3. Update your backend to use the correct agent ID

### Error: "Network and policyId combination not supported"

**Cause**: The payment service doesn't have a payment source for Preprod network.

**Solution**: Restart services with fresh database (Step 1)

### Error: "Pay by time must be before submit result time (min. 5 minutes)"

**Cause**: Time validation failed.

**Solution**: Already fixed in the updated code. We now use:
- payByTime: now + 6 minutes
- submitResultTime: now + 20 minutes

### Error: "Submit result time must be in the future (min. 15 minutes)"

**Cause**: submitResultTime is too close to now.

**Solution**: Already fixed. We use +20 minutes.

### Error: "Internal Server Error"

**Cause**: Usually means the Blockfrost API key is invalid or over limit.

**Solution**:
1. Check docker logs: `docker logs masumi-payment-service | tail -n 50`
2. Verify Blockfrost key is working:
   ```bash
   curl -s "https://cardano-preprod.blockfrost.io/api/v0/health" \
     -H "project_id: preprodbtY1TeOBRHThbfxhdLdw5xLzyLK329AT"
   ```
3. If over limit, get a new key from https://blockfrost.io/

## Environment Variables Summary

### Your Aura Backend (.env)
```env
PORT=3005
MASUMI_REGISTRY_URL=http://localhost:3000/api/v1
MASUMI_PAYMENT_URL=http://localhost:3001/api/v1/payment
ADMIN_TOKEN=F93A7D1C5E82B4F9D2A6C4E1F87B9A33
MOCK_PAYMENT=false
```

### Docker Compose (.env)
```env
ENCRYPTION_KEY=f6418c048feb57e18d4e4abe4dbeffa2
ADMIN_KEY=F93A7D1C5E82B4F9D2A6C4E1F87B9A33
BLOCKFROST_API_KEY_PREPROD=preprodbtY1TeOBRHThbfxhdLdw5xLzyLK329AT
```

## Next Steps

1. **Restart Masumi services** with fresh database
2. **Verify** payment sources and wallets exist
3. **Get** a valid agent identifier
4. **Test** your backend with `node verify-final.js`
5. If still failing, check `docker logs masumi-payment-service` for errors

## Need Help?

If you're still stuck, provide:
1. Output of: `docker logs masumi-payment-service | tail -n 100`
2. Output of: `curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" http://localhost:3001/api/v1/payment-source/ | jq`
3. The exact error message from your backend
