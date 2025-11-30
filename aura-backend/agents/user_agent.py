#!/usr/bin/env python3
"""
User Agent - Polls for offers and auto-accepts based on user preferences
This is the "Digital Bodyguard" that protects user privacy and maximizes earnings
"""

import requests
import time
import json
import sys
from datetime import datetime

# Configuration 
BACKEND_URL = "http://localhost:4000/api/v1"
POLL_INTERVAL = 10  # seconds

class UserAgent:
    def __init__(self, user_id, user_wallet=None):
        self.user_id = user_id
        self.user_wallet = user_wallet
        self.user_preferences = None
        self.accepted_offers = []

    def fetch_user_preferences(self):
        """Fetch user preferences from database"""

        try:
            response = requests.get(
                f"{BACKEND_URL}/user/{self.user_id}",
                timeout=10
            )

            if response.status_code == 200:
                data = response.json()
                self.user_preferences = data.get('user', {})

                print("✅ User preferences loaded:")
                print(f"   Name: {self.user_preferences.get('name')}")
                print(f"   Interests: {self.user_preferences.get('interests')}")
                print(f"   Min Bid: {self.user_preferences.get('minBidADA')} ADA")
                print(f"   Max Ads/Day: {self.user_preferences.get('maxAdsPerDay')}")
                print(f"   Ads Viewed: {self.user_preferences.get('adsViewed')}")
                print(f"   Total Earnings: {self.user_preferences.get('totalEarnings')} ADA")

                return True
            else:
                print(f"❌ Failed to fetch preferences: {response.status_code}")
                print(f"   Response: {response.text}")
                return False

        except Exception as e:
            print(f"❌ Error fetching preferences: {str(e)}")
            return False

    def get_available_offers(self):
        """Fetch all available offers"""

        try:
            response = requests.get(
                f"{BACKEND_URL}/offers?status=ACTIVE",
                timeout=10
            )

            if response.status_code == 200:
                data = response.json()
                return data.get('offers', [])
            else:
                print(f"⚠️ Failed to fetch offers: {response.status_code}")
                return []

        except Exception as e:
            print(f"❌ Error fetching offers: {str(e)}")
            return []

    def evaluate_offer(self, offer):
        """
        Evaluate if an offer matches user preferences
        This is the Digital Bodyguard logic!
        """

        if not self.user_preferences:
            print("   ❌ No user preferences loaded")
            return False

        category = offer['category'].lower()
        bid = offer['bidAmount']

        # 1. Check forbidden categories
        forbidden = ['gambling', 'casino', 'betting']
        if category in forbidden:
            print(f"   ❌ Rejected (forbidden category): {category}")
            return False

        # 2. Check if user is interested in this category
        user_interests = [i.lower() for i in self.user_preferences.get('interests', [])]
        if category not in user_interests:
            print(f"   ❌ Rejected (not interested): {category}")
            return False

        # 3. Check minimum bid
        min_bid = self.user_preferences.get('minBidADA', 0)
        if bid < min_bid:
            print(f"   ❌ Rejected (bid too low): {bid} ADA < {min_bid} ADA")
            return False

        # 4. Check daily ad limit
        ads_viewed = self.user_preferences.get('adsViewed', 0)
        max_ads = self.user_preferences.get('maxAdsPerDay', 10)
        if ads_viewed >= max_ads:
            print(f"   ❌ Rejected (daily limit reached): {ads_viewed}/{max_ads}")
            return False

        print(f"   ✅ Offer matches all preferences!")
        return True

    def accept_offer(self, offer_id):
        """Accept an offer and trigger payment"""

        payload = {
            "userId": self.user_id,
            "userWallet": self.user_wallet or self.user_preferences.get('walletAddress')
        }

        try:
            response = requests.post(
                f"{BACKEND_URL}/offers/{offer_id}/accept",
                json=payload,
                timeout=15
            )

            if response.status_code == 200:
                data = response.json()
                transaction = data.get('transaction', {})

                print(f"   🎉 Offer accepted!")
                print(f"   Transaction ID: {transaction.get('id')}")
                print(f"   Amount: {transaction.get('amount')} ADA")
                print(f"   TX Hash: {transaction.get('txHash')}")
                print(f"   Total Earnings: {data.get('userEarnings')} ADA")

                if data.get('mock'):
                    print(f"   ⚠️ Mock payment mode")

                self.accepted_offers.append(offer_id)

                # Update local preferences cache
                self.user_preferences['totalEarnings'] = data.get('userEarnings')
                self.user_preferences['adsViewed'] = self.user_preferences.get('adsViewed', 0) + 1

                return True

            elif response.status_code == 400:
                error = response.json().get('error', 'Unknown error')
                print(f"   ⚠️ Cannot accept: {error}")
                return False

            else:
                print(f"   ❌ Failed to accept: {response.status_code}")
                print(f"   Response: {response.text}")
                return False

        except Exception as e:
            print(f"   ❌ Error accepting offer: {str(e)}")
            return False

    def poll_and_accept(self):
        """Main polling loop - continuously check for new offers"""

        print(f"\n🤖 User Agent active for user: {self.user_id}")
        print(f"📡 Polling every {POLL_INTERVAL}s for new offers...\n")

        # Fetch user preferences first
        if not self.fetch_user_preferences():
            print("❌ Failed to load user preferences. Exiting.")
            return

        poll_count = 0
        while True:
            try:
                # Reload preferences every 5 polls (50 seconds) to pick up changes
                if poll_count % 5 == 0 and poll_count > 0:
                    print(f"🔄 Reloading user preferences...")
                    self.fetch_user_preferences()
                
                poll_count += 1
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Checking for offers...")

                offers = self.get_available_offers()

                if not offers:
                    print(f"   No active offers found.")
                else:
                    print(f"   Found {len(offers)} active offers")

                    for offer in offers:
                        offer_id = offer['id']

                        # Skip if already accepted
                        if offer_id in self.accepted_offers:
                            continue

                        print(f"\n   📢 New Offer: {offer_id[:8]}...")
                        print(f"   Category: {offer['category']}")
                        print(f"   Bid: {offer['bidAmount']} ADA")

                        # Evaluate offer
                        if self.evaluate_offer(offer):
                            # Auto-accept
                            self.accept_offer(offer_id)

                # Wait before next poll
                print(f"\n⏳ Next check in {POLL_INTERVAL}s...\n")
                time.sleep(POLL_INTERVAL)

            except KeyboardInterrupt:
                print("\n\n👋 Stopping user agent...")
                print(f"📊 Total offers accepted: {len(self.accepted_offers)}")
                if self.user_preferences:
                    print(f"💰 Total earnings: {self.user_preferences.get('totalEarnings', 0)} ADA")
                sys.exit(0)

            except Exception as e:
                print(f"❌ Polling error: {str(e)}")
                time.sleep(POLL_INTERVAL)


def main():
    """Main entry point for user agent"""

    print("=" * 60)
    print("🛡️ AURA USER AGENT - Your Digital Bodyguard")
    print("=" * 60)

    # Get user ID from command line
    if len(sys.argv) > 1:
        user_id = sys.argv[1]
    else:
        print("\n⚠️ No user ID provided. Please provide as argument:")
        print("   python3 user_agent.py <user_id>")
        sys.exit(1)

    # Optional: Get wallet from command line
    user_wallet = sys.argv[2] if len(sys.argv) > 2 else None

    # Initialize agent
    agent = UserAgent(user_id, user_wallet)

    # Start polling
    agent.poll_and_accept()


if __name__ == "__main__":
    main()
