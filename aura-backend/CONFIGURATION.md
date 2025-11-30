# Aura Backend Configuration

## Environment Variables (.env)

| Variable | Description | Default / Example |
|----------|-------------|-------------------|
| `PORT` | Server port | `3000` |
| `MASUMI_PAYMENT_URL` | Masumi Payment Service URL | `http://localhost:3001/api/v1/payment/pay` |
| `MASUMI_REGISTRY_URL` | Masumi Registry Service URL | `http://localhost:3002/api/v1` |
| `AGENT_WEBHOOK_URL` | Your Custom AI Agent Webhook | `https://masumi-n8n.up.railway.app/webhook/demo2` |

## API Keys & Wallets

You need to ensure your Masumi services are running and configured with the correct wallets.

### Masumi Payment Service
Ensure the `payment-service` is running on port 3001 (or update `.env`).
It requires:
- `buyingWallet`: The wallet paying for the ad (Advertiser).
- `sellingWallet`: The wallet receiving the payment (User/Agent).

### AI Agent
Ensure your n8n webhook is active at `AGENT_WEBHOOK_URL`.

## Running the Backend

```bash
npm start
```

## Testing

You can use the provided `test-flow.js` to simulate a full flow:

```bash
node test-flow.js
```
