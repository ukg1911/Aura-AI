#!/bin/bash

# Script to check and register agent identifier with Masumi Payment Service

echo "=== Checking Masumi Payment Service Configuration ==="

# 1. Check payment sources
echo -e "\n1. Payment Sources:"
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3001/api/v1/payment-source/ | jq -r '.data.PaymentSources[] | "ID: \(.id)\nNetwork: \(.network)\nPolicy ID: \(.policyId)\nSelling Wallet: \(.SellingWallets[0].walletAddress)\n"'

# 2. Check for registered agent identifiers
echo -e "\n2. Checking Payment Source Identifiers (Agent IDs):"
PAYMENT_SOURCE_ID=$(curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3001/api/v1/payment-source/ | jq -r '.data.PaymentSources[0].id')

echo "Payment Source ID: $PAYMENT_SOURCE_ID"

# 3. Check registry for valid agent IDs
echo -e "\n3. Available Agent IDs from Registry:"
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3000/api/v1/registry-entry/ | jq -r '.data.entries[] | "Name: \(.name)\nAgent ID: \(.agentIdentifier)\n"' | head -20

echo -e "\n=== SOLUTION ==="
echo "The agent identifier must be registered in the payment service."
echo "This typically happens when a payment is made TO that agent."
echo ""
echo "For testing, you can either:"
echo "1. Use an agent ID that has already received a payment"
echo "2. Make a test payment to register the agent ID"
echo "3. Use the selling wallet's vkey to derive the agent identifier"
echo ""
echo "Selling Wallet VKey from payment source:"
curl -s -H "token: F93A7D1C5E82B4F9D2A6C4E1F87B9A33" \
  http://localhost:3001/api/v1/payment-source/ | jq -r '.data.PaymentSources[0].SellingWallets[0].walletVkey'
