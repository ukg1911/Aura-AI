const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export interface Offer {
  id: string;
  title: string;
  price: number;
  token: string;
  metadata?: {
    interest?: string;
    description?: string;
    targetAudience?: string[];
  };
  status: 'open' | 'pending_payment' | 'completed' | 'cancelled';
  created_at: string;
}

export interface CreateOfferPayload {
  title: string;
  price: number;
  token: string;
  metadata?: Record<string, any>;
}

export interface AcceptOfferPayload {
  user_id?: string;
  walletAddress?: string;
  purchaserNote?: string;
}

export interface UserPreferences {
  interests: string[];
  minBid: number;
  maxAdsPerDay: number;
}

class ApiService {
  private async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Payment sources
  async getPaymentSources() {
    return this.fetch('/payment-source/');
  }

  // Offers
  async getOffers(params?: { status?: string; tag?: string }): Promise<Offer[]> {
    const query = new URLSearchParams(params as any).toString();
    const response: any = await this.fetch(`/offers${query ? `?${query}` : ''}`);
    return response.offers || [];
  }

  async createOffer(payload: CreateOfferPayload): Promise<Offer> {
    // Transform frontend payload to backend format
    const backendPayload = {
      marketerDid: `did:marketer:${Date.now()}`,
      category: payload.metadata?.interest || payload.metadata?.targetAudience?.[0] || 'general',
      bidAmount: payload.price,
      creativeFile: payload.metadata?.description || payload.title,
      budget: 1000
    };

    const response: any = await this.fetch('/offers', {
      method: 'POST',
      body: JSON.stringify(backendPayload),
    });
    return response.offer || response;
  }

  async acceptOffer(offerId: string, payload: AcceptOfferPayload) {
    // Get user data from localStorage if not provided
    const userId = payload.user_id || localStorage.getItem('aura_user_id') || 'demo-user';
    const userData = localStorage.getItem('aura_user_data');
    const walletAddress = payload.walletAddress ||
      (userData ? JSON.parse(userData).walletAddress : null) ||
      'addr_test1qq7csstw9vacekavgmkhekwfqgdf5aqpmhnh2xtatkfv5vnzt2x9hzgt3ctsftr7v74yf6th23zn47fygq97cqg3vxqslvjdkj';

    const backendPayload = {
      userId,
      userWallet: walletAddress
    };

    const response: any = await this.fetch(`/offers/${offerId}/accept`, {
      method: 'POST',
      body: JSON.stringify(backendPayload),
    });
    return response;
  }

  // User preferences
  async getUserPreferences(): Promise<UserPreferences> {
    // Try to get from backend first
    try {
      const userId = localStorage.getItem('aura_user_id') || '3c1f2adf-7f92-443f-ad71-6bccccc63321';
      const response: any = await this.fetch(`/user/${userId}`);
      if (response.user) {
        return {
          interests: response.user.interests || [],
          minBid: response.user.minBidADA || 0,
          maxAdsPerDay: response.user.maxAdsPerDay || 10,
        };
      }
    } catch (error) {
      console.error('Failed to fetch preferences from backend:', error);
    }

    // Fallback to localStorage
    const prefs = localStorage.getItem('userPreferences');
    return prefs ? JSON.parse(prefs) : {
      interests: [],
      minBid: 0,
      maxAdsPerDay: 10,
    };
  }

  async updateUserPreferences(prefs: UserPreferences): Promise<void> {
    const userId = localStorage.getItem('aura_user_id') || '3c1f2adf-7f92-443f-ad71-6bccccc63321';

    // Save to backend
    await this.fetch('/user/update-preferences', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        interests: prefs.interests,
        minBidADA: prefs.minBid,
        maxAdsPerDay: prefs.maxAdsPerDay
      }),
    });

    // Also save to localStorage as cache
    localStorage.setItem('userPreferences', JSON.stringify(prefs));
  }

  // Dashboard stats
  async getUserStats(userId: string) {
    return this.fetch(`/dashboard/user/${userId}/stats`);
  }

  // Wallet balance
  async getWalletBalance(walletAddress: string, network: string = 'Preprod') {
    return this.fetch(`/wallet/balance/${walletAddress}?network=${network}`);
  }
}

export const api = new ApiService();
