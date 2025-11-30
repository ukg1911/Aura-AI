# Postman Testing Guide for Aura Backend

## Setup

1. **Start the Backend Server**:
   ```bash
   cd /home/aaditya/backend-hack/aura-backend
   npm start
   ```
   
   Verify it's running - you should see:
   ```
   Aura Backend running on port 3005
   Masumi Registry: http://localhost:3000/api/v1
   Masumi Payment: http://localhost:3001/api/v1/payment/pay
   ```

2. **Import Postman Collection**:
   - Open Postman
   - Click "Import" button
   - Select the file: `Aura_Backend_Postman_Collection.json`
   - All 11 test requests will be imported

## Testing Flow (Step-by-Step)

### Step 1: Register a User
**Request**: `POST http://localhost:3005/user/register`

**Body**:
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "interests": ["laptop", "travel", "technology"],
  "minBidADA": 5,
  "maxAdsPerDay": 10,
  "walletAddress": "addr_test_user_alice_wallet_123"
}
```

**Expected Response** (Status 201):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",  // ← SAVE THIS ID
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "interests": ["laptop", "travel", "technology"],
    "minBidADA": 5,
    "maxAdsPerDay": 10,
    "walletAddress": "addr_test_user_alice_wallet_123",
    "adsViewedToday": 0,
    "lastAdViewDate": "2025-11-29",
    "createdAt": "2025-11-29T10:00:00.000Z",
    "masumiAgentId": "registered_on_masumi"
  }
}
```

**⚠️ IMPORTANT**: Copy the `user.id` value - you'll need it for subsequent requests!

---

### Step 2: Update User Preferences (Optional)
**Request**: `POST http://localhost:3005/user/update-preferences`

**Body** (replace `userId` with the ID from Step 1):
```json
{
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "interests": ["laptop", "coding", "ai"],
  "minBidADA": 7
}
```

**Expected Response** (Status 200):
```json
{
  "message": "Preferences updated",
  "user": {
    "id": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
    "interests": ["laptop", "coding", "ai"],
    "minBidADA": 7
  }
}
```

---

### Step 3: Create a Valid Campaign (Laptop)
**Request**: `POST http://localhost:3005/marketer/create-campaign`

**Body**:
```json
{
  "marketerDid": "did:cardano:marketer_tech_company",
  "adCategory": "laptop",
  "bidAmountADA": 10,
  "creativeFile": "http://ipfs.io/ipfs/QmTestLaptopAd"
}
```

**Expected Response** (Status 201):
```json
{
  "message": "Campaign created successfully",
  "campaign": {
    "id": "2e7a04a5-7600-40ca-ac22-aeacb92e189d",  // ← SAVE THIS ID
    "marketerDid": "did:cardano:marketer_tech_company",
    "category": "laptop",
    "bidAmountADA": 10,
    "creativeCid": "QmMockHashxyz123",
    "status": "ACTIVE",
    "createdAt": "2025-11-29T10:05:00.000Z"
  }
}
```

**⚠️ IMPORTANT**: Copy the `campaign.id` value!

---

### Step 4: Create a Gambling Campaign (For Testing Rejection)
**Request**: `POST http://localhost:3005/marketer/create-campaign`

**Body**:
```json
{
  "marketerDid": "did:cardano:evil_marketer",
  "adCategory": "gambling",
  "bidAmountADA": 100,
  "creativeFile": "http://ipfs.io/ipfs/QmGamblingAd"
}
```

**Expected Response** (Status 201):
```json
{
  "message": "Campaign created successfully",
  "campaign": {
    "id": "75ad4e1a-8816-415e-aa38-df89aa7f6d22",  // ← SAVE THIS ID TOO
    "category": "gambling",
    ...
  }
}
```

---

### Step 5: Discover Matching Users (Valid Campaign)
**Request**: `POST http://localhost:3005/marketer/discover-matching-users`

**Body** (use laptop campaign ID from Step 3):
```json
{
  "campaignId": "2e7a04a5-7600-40ca-ac22-aeacb92e189d"
}
```

**Expected Response** (Status 200):
```json
{
  "campaignId": "2e7a04a5-7600-40ca-ac22-aeacb92e189d",
  "matchedUsersCount": 1,
  "acceptedUserIds": [
    "a2f88ca3-731b-4cbc-9861-50a961d61ccb"  // Your user from Step 1
  ]
}
```

**✅ SUCCESS**: User matched because:
- Category "laptop" is in user's interests
- Bid 10 ADA > minimum 5 ADA
- Not gambling content

---

### Step 6: Discover Matching Users (Gambling - Should Reject)
**Request**: `POST http://localhost:3005/marketer/discover-matching-users`

**Body** (use gambling campaign ID from Step 4):
```json
{
  "campaignId": "75ad4e1a-8816-415e-aa38-df89aa7f6d22"
}
```

**Expected Response** (Status 200):
```json
{
  "campaignId": "75ad4e1a-8816-415e-aa38-df89aa7f6d22",
  "matchedUsersCount": 0,
  "acceptedUserIds": []
}
```

**✅ SUCCESS**: No matches because gambling is automatically rejected!

---

### Step 7: Pay User (Execute Ad)
**Request**: `POST http://localhost:3005/marketer/pay-user`

**Body** (use laptop campaign ID and user ID):
```json
{
  "campaignId": "2e7a04a5-7600-40ca-ac22-aeacb92e189d",
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "marketerWallet": "addr_test_marketer_wallet_999"
}
```

**Expected Response** (Status 200):
```json
{
  "status": "SUCCESS",
  "message": "Payment successful",
  "transaction": {
    "id": "ce76cc17-896f-435b-b64a-0d734b60f574",
    "campaignId": "2e7a04a5-7600-40ca-ac22-aeacb92e189d",
    "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
    "amountADA": 10,
    "status": "COMPLETED",
    "txHash": "mock_fallback_tx_1764410368013",
    "timestamp": "2025-11-29T10:10:00.000Z"
  },
  "masumiResponse": {
    "status": "success",
    "data": {
      "txHash": "mock_fallback_tx_1764410368013"
    }
  }
}
```

**✅ SUCCESS**: Payment executed! User earned 10 ADA.

---

## Additional Tests

### Test 8: Direct User Agent Evaluation (Accept)
**Request**: `POST http://localhost:3005/user-agent/evaluate-offer`

**Body**:
```json
{
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "advertiserId": "did:cardano:test_advertiser",
  "adCategory": "laptop",
  "amountOfferedADA": 10,
  "creativeCID": "QmTestCID"
}
```

**Expected**: `{ "status": "ACCEPT", ... }`

---

### Test 9: Reject Low Bid
**Body**:
```json
{
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "advertiserId": "did:cardano:cheap_advertiser",
  "adCategory": "laptop",
  "amountOfferedADA": 2,
  "creativeCID": "QmTestCID"
}
```

**Expected**: `{ "status": "REJECT", "reason": "Bid too low. Minimum required: 5 ADA" }`

---

### Test 10: Reject Category Mismatch
**Body**:
```json
{
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "advertiserId": "did:cardano:food_advertiser",
  "adCategory": "food",
  "amountOfferedADA": 10,
  "creativeCID": "QmTestCID"
}
```

**Expected**: `{ "status": "REJECT", "reason": "Category mismatch" }`

---

### Test 11: Reject Gambling (Policy Violation)
**Body**:
```json
{
  "userId": "a2f88ca3-731b-4cbc-9861-50a961d61ccb",
  "advertiserId": "did:cardano:casino_advertiser",
  "adCategory": "gambling",
  "amountOfferedADA": 1000,
  "creativeCID": "QmTestCID"
}
```

**Expected**: `{ "status": "REJECT", "reason": "Policy Violation: Gambling content not allowed" }`

---

## Quick Reference: All Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/user/register` | Register new user |
| POST | `/user/update-preferences` | Update user settings |
| POST | `/marketer/create-campaign` | Create ad campaign |
| POST | `/marketer/discover-matching-users` | Find matching users |
| POST | `/marketer/pay-user` | Execute payment |
| POST | `/user-agent/evaluate-offer` | Test agent logic directly |

---

## Troubleshooting

**Problem**: "Cannot connect to localhost:3005"
- **Solution**: Make sure you ran `npm start` from the project root

**Problem**: "User not found" or "Campaign not found"
- **Solution**: Make sure you're using the correct IDs from previous responses

**Problem**: Environment variables showing as `undefined`
- **Solution**: Run `npm start` from `/home/aaditya/backend-hack/aura-backend` (not from `src/`)

---

## Summary of Expected Results

✅ **User Registration**: Creates user with interests  
✅ **Valid Campaign Match**: Laptop ad matches user with laptop interest  
✅ **Gambling Rejection**: Gambling ads get 0 matches  
✅ **Low Bid Rejection**: Bids below minBidADA are rejected  
✅ **Category Mismatch**: Ads outside user interests are rejected  
✅ **Payment Execution**: Successful payment triggers Masumi service  
