#!/usr/bin/env python3
"""
Marketer Agent - Creates and manages advertising campaigns
"""

import requests
import time
import json 
import sys
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:4000/api/v1"
POLL_INTERVAL = 30  # seconds

class MarketerAgent:
    def __init__(self, marketer_did, budget=1000):
        self.marketer_did = marketer_did
        self.budget = budget
        self.created_campaigns = []

    def create_campaign(self, category, bid_amount, creative_file=None):
        """Create a new advertising campaign/offer"""

        payload = {
            "marketerDid": self.marketer_did,
            "category": category,
            "bidAmount": bid_amount,
            "creativeFile": creative_file or "ipfs://QmMockCreative",
            "budget": self.budget
        }

        try:
            response = requests.post(
                f"{BACKEND_URL}/offers",
                json=payload,
                timeout=10
            )

            if response.status_code == 201:
                data = response.json()
                campaign_id = data['offer']['id']
                self.created_campaigns.append(campaign_id)

                print(f"✅ Campaign created successfully!")
                print(f"   ID: {campaign_id}")
                print(f"   Category: {category}")
                print(f"   Bid: {bid_amount} ADA")

                return campaign_id
            else:
                print(f"❌ Failed to create campaign: {response.status_code}")
                print(f"   Response: {response.text}")
                return None

        except Exception as e:
            print(f"❌ Error creating campaign: {str(e)}")
            return None

    def get_campaign_stats(self, campaign_id):
        """Get statistics for a specific campaign"""

        try:
            response = requests.get(
                f"{BACKEND_URL}/offers?status=ACTIVE",
                timeout=10
            )

            if response.status_code == 200:
                data = response.json()
                campaigns = data.get('offers', [])

                for campaign in campaigns:
                    if campaign['id'] == campaign_id:
                        return campaign

            return None

        except Exception as e:
            print(f"❌ Error fetching campaign stats: {str(e)}")
            return None

    def monitor_campaigns(self):
        """Continuously monitor all created campaigns"""

        print(f"\n🔍 Monitoring {len(self.created_campaigns)} campaigns...")

        while True:
            try:
                for campaign_id in self.created_campaigns:
                    stats = self.get_campaign_stats(campaign_id)

                    if stats:
                        print(f"\n📊 Campaign {campaign_id[:8]}...")
                        print(f"   Category: {stats['category']}")
                        print(f"   Bid: {stats['bidAmount']} ADA")
                        print(f"   Spent: {stats['spent']} / {stats['budget']} ADA")
                        print(f"   Status: {stats['status']}")

                print(f"\n⏳ Next update in {POLL_INTERVAL}s...")
                time.sleep(POLL_INTERVAL)

            except KeyboardInterrupt:
                print("\n\n👋 Stopping marketer agent...")
                sys.exit(0)
            except Exception as e:
                print(f"❌ Monitoring error: {str(e)}")
                time.sleep(POLL_INTERVAL)


def main():
    """Main entry point for marketer agent"""

    print("=" * 60)
    print("🚀 AURA MARKETER AGENT")
    print("=" * 60)

    # Initialize agent
    marketer_did = f"did:cardano:marketer_{int(time.time())}"
    agent = MarketerAgent(marketer_did, budget=1000)

    # Create sample campaigns
    print("\n📝 Creating sample campaigns...")

    campaigns = [
        {"category": "tech", "bid": 10, "creative": "ipfs://QmTechAd"},
        {"category": "finance", "bid": 15, "creative": "ipfs://QmFinanceAd"},
        {"category": "gaming", "bid": 8, "creative": "ipfs://QmGamingAd"},
    ]

    for campaign in campaigns:
        agent.create_campaign(
            campaign["category"],
            campaign["bid"],
            campaign["creative"]
        )
        time.sleep(1)  # Brief delay between creations

    # Start monitoring
    agent.monitor_campaigns()


if __name__ == "__main__":
    main()
