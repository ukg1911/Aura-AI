# Aura Backend API Documentation

## Base URL
`http://localhost:3005`

## 1. User Registration
**Endpoint**: `POST /user/register`

**Description**: Registers a new user and creates a Masumi Registry entry.

**Body**:
```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "interests": ["laptop", "travel"],
  "minBidADA": 5,
  "maxAdsPerDay": 10,
  "walletAddress": "addr_test_user_wallet_123"
}
```

**Response**:
```json
{
  "message": "User registered successfully",
  "user": { ... }
}
```

---

## 2. Update User Preferences
**Endpoint**: `POST /user/update-preferences`

**Body**:
```json
{
  "userId": "<UUID_FROM_REGISTER>",
  "interests": ["laptop", "coding"],
  "minBidADA": 6
}
```

---

## 3. Create Marketer Campaign
**Endpoint**: `POST /marketer/create-campaign`

**Body**:
```json
{
  "marketerDid": "did:cardano:123...",
  "adCategory": "laptop",
  "bidAmountADA": 10,
  "creativeFile": "base64_or_url"
}
```

**Response**:
```json
{
  "message": "Campaign created successfully",
  "campaign": { "id": "<CAMPAIGN_ID>", ... }
}
```

---

## 4. Discover Matching Users
**Endpoint**: `POST /marketer/discover-matching-users`

**Description**: Queries all User Agents. Returns IDs of users who accepted the offer.

**Body**:
```json
{
  "campaignId": "<CAMPAIGN_ID>"
}
```

**Response**:
```json
{
  "campaignId": "...",
  "matchedUsersCount": 1,
  "acceptedUserIds": ["<USER_ID>"]
}
```

---

## 5. Pay User (Execute Ad)
**Endpoint**: `POST /marketer/pay-user`

**Description**: Triggers Masumi Payment from Marketer to User.

**Body**:
```json
{
  "campaignId": "<CAMPAIGN_ID>",
  "userId": "<USER_ID>",
  "marketerWallet": "addr_test_marketer_wallet_999"
}
```

**Response**:
```json
{
  "status": "SUCCESS",
  "message": "Payment successful",
  "transaction": { ... }
}
```

---

## Environment Variables (.env)
```
PORT=3005
MASUMI_REGISTRY_URL=http://localhost:3000/api/v1
MASUMI_PAYMENT_URL=http://localhost:3001/api/v1/payment/pay
ADMIN_TOKEN=F93A7D1C5E82B4F9D2A6C4E1F87B9A33
MOCK_PAYMENT=false
```
