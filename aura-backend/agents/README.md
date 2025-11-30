# AURA Python Agents

Autonomous agents for the AURA decentralized ad marketplace.

## Installation

```bash
cd /home/aaditya/backend-hack/aura-backend/agents
pip3 install -r requirements.txt
```

## Agents

### 1. User Agent (Digital Bodyguard)

Your personal "Digital Bodyguard" that filters ads and maximizes your earnings while protecting your privacy.

**Usage:**
```bash
python3 user_agent.py <user_id>
```

**What it does:**
- Fetches your preferences from the database (interests, minimum bid, max ads per day)
- Polls for new offers every 10 seconds
- Automatically evaluates each offer against your rules:
  - ✅ Must match your interests
  - ✅ Must meet minimum bid requirement
  - ✅ Must respect daily ad limit
  - ❌ Blocks forbidden categories (gambling, casino, betting)
- Auto-accepts matching offers and triggers payment
- Displays earnings and transaction details

**Example:**
```bash
# First, register a user via frontend or API
# Then run the agent with the user ID
python3 user_agent.py 550e8400-e29b-41d4-a716-446655440000
```

### 2. Marketer Agent

Creates and monitors advertising campaigns.

**Usage:**
```bash
python3 marketer_agent.py
```

**What it does:**
- Creates 3 sample campaigns (tech, finance, gaming)
- Monitors campaign performance (budget, spent, status)
- Displays stats every 30 seconds

## Configuration

Edit the Python files to customize:
- `BACKEND_URL` - Backend server URL (default: http://localhost:4000/api/v1)
- `POLL_INTERVAL` - How often to check for updates
- User preferences (interests, min bid, etc.) are fetched from database

## Example Workflow

1. **Start backend:**
   ```bash
   cd /home/aaditya/backend-hack/aura-backend
   npm start
   ```

2. **Register a user** (via frontend or curl):
   ```bash
   curl -X POST http://localhost:4000/api/v1/user/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Alice",
       "walletAddress": "addr_test_alice",
       "interests": ["tech", "finance"],
       "minBidADA": 5,
       "maxAdsPerDay": 10
     }'
   # Save the user ID from response
   ```

3. **Start user agent:**
   ```bash
   python3 user_agent.py <user_id_from_step_2>
   ```

4. **Start marketer agent** (in another terminal):
   ```bash
   python3 marketer_agent.py
   ```

5. **Watch the magic happen!**
   - Marketer agent creates campaigns
   - User agent automatically accepts matching offers
   - User gets paid in ADA for viewing ads

## Troubleshooting

**"Failed to load user preferences"**
- Check that user ID exists in database
- Verify backend is running on port 4000

**"No active offers found"**
- Run the marketer agent to create some offers
- Check that offers match your interests and minimum bid

**Connection errors**
- Ensure backend is running: `npm start` in aura-backend directory
- Check `BACKEND_URL` matches your backend port

## Digital Bodyguard Concept

The user agent acts as your personal bodyguard:
- **You set the rules**: What you're interested in, minimum payment, daily limits
- **The bodyguard filters ALL offers**: Rejects anything that doesn't match
- **You never see spam**: Only relevant, well-paying offers reach you
- **You get paid**: Automatic payment in ADA cryptocurrency
- **Privacy-first**: Advertisers never see you directly
