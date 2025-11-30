import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { api, Offer, UserPreferences } from "@/lib/api";
import { Loader2, CheckCircle2, TrendingDown } from "lucide-react";

const INTERESTS = ["Tech", "Finance", "Health", "Gaming", "Fashion", "Food"];

const UserNode = () => {
  const { toast } = useToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>({
    interests: [],
    minBid: 0,
    maxAdsPerDay: 10,
  });
  const [stats, setStats] = useState<any>(null);

  const loadData = async () => {
    try {
      const userId = localStorage.getItem('aura_user_id') || '3c1f2adf-7f92-443f-ad71-6bccccc63321';
      const [offersData, prefsData, statsData] = await Promise.all([
        api.getOffers({ status: 'open' }),
        api.getUserPreferences(),
        api.getUserStats(userId).catch(() => ({ stats: { totalEarnings: 0, adsViewed: 0, acceptedOffers: 0 } }))
      ]);
      setOffers(offersData);
      setPreferences(prefsData);
      setStats((statsData as any).stats);
    } catch (error: any) {
      toast({
        title: "Failed to load data",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateAgent = async () => {
    try {
      await api.updateUserPreferences(preferences);
      toast({
        title: "Agent Updated ✓",
        description: "Your preferences have been saved.",
      });
      loadData();
    } catch (error: any) {
      toast({
        title: "Failed to update",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    setAccepting(offerId);
    try {
      await api.acceptOffer(offerId, {});
      toast({
        title: "Offer Accepted! 🎉",
        description: "Processing payment...",
      });
      loadData();
    } catch (error: any) {
      toast({
        title: "Failed to accept offer",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAccepting(null);
    }
  };

  const toggleInterest = (interest: string) => {
    setPreferences(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const matchingOffers = offers.filter(offer => {
    const meetsMinBid = offer.price >= preferences.minBid;
    const matchesInterest = preferences.interests.length === 0 ||
      preferences.interests.some(int =>
        offer.metadata?.interest?.toLowerCase().includes(int.toLowerCase()) ||
        offer.metadata?.targetAudience?.some((aud: string) =>
          aud.toLowerCase().includes(int.toLowerCase())
        )
      );
    return meetsMinBid && matchesInterest;
  });

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold glow-text mb-2">User Node</h1>
          <p className="text-muted-foreground">Configure your agent and view matched offers</p>
        </div>

        {/* Agent Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4 glass">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Earnings</p>
                <p className="text-2xl font-bold text-primary">{stats.totalEarnings} ADA</p>
              </div>
            </Card>
            <Card className="p-4 glass">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Accepted Offers</p>
                <p className="text-2xl font-bold">{stats.acceptedOffers || 0}</p>
              </div>
            </Card>
            <Card className="p-4 glass">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Ads Viewed</p>
                <p className="text-2xl font-bold">{stats.adsViewed}</p>
              </div>
            </Card>
            <Card className="p-4 glass">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Matched Offers</p>
                <p className="text-2xl font-bold text-green-500">{matchingOffers.length}</p>
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent Rules - Left Column */}
          <Card className="lg:col-span-1 p-6 glass space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Agent Rules</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Configure what ads your agent accepts automatically
              </p>
            </div>

            {/* Interests */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Interests</Label>
              <div className="space-y-3">
                {INTERESTS.map((interest) => (
                  <div key={interest} className="flex items-center gap-3">
                    <Checkbox
                      id={interest}
                      checked={preferences.interests.includes(interest)}
                      onCheckedChange={() => toggleInterest(interest)}
                      className="border-primary"
                    />
                    <Label htmlFor={interest} className="cursor-pointer font-normal">
                      {interest}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Min Bid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Min Bid (ADA)</Label>
                <span className="text-primary font-bold">{preferences.minBid.toFixed(2)}</span>
              </div>
              <Slider
                value={[preferences.minBid]}
                onValueChange={([val]) => setPreferences(prev => ({ ...prev, minBid: val }))}
                max={10}
                step={0.1}
                className="py-4"
              />
            </div>

            {/* Max Ads */}
            <div className="space-y-2">
              <Label htmlFor="maxAds" className="text-base font-semibold">Max Ads / Day</Label>
              <Input
                id="maxAds"
                type="number"
                value={preferences.maxAdsPerDay}
                onChange={(e) => setPreferences(prev => ({ ...prev, maxAdsPerDay: parseInt(e.target.value) || 0 }))}
                className="bg-secondary border-border"
              />
            </div>

            <Button
              onClick={handleUpdateAgent}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              Update Agent
            </Button>
          </Card>

          {/* Live Offers - Right Column */}
          <Card className="lg:col-span-2 p-6 glass space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Live Offers</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {matchingOffers.length} offers match your criteria
                </p>
              </div>
              {matchingOffers.length > 0 && (
                <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                  <span className="text-primary font-semibold">{matchingOffers.length} Matched</span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : matchingOffers.length === 0 ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
                  <TrendingDown className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">No Matching Offers</h3>
                  <p className="text-muted-foreground mb-4">
                    Try lowering your minimum bid or expanding your interests
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setPreferences(prev => ({ ...prev, minBid: 0 }))}
                  >
                    Lower Minimum Bid
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {matchingOffers.map((offer) => (
                  <Card key={offer.id} className="p-5 bg-secondary/50 hover:bg-secondary/70 border-border/50 hover:border-primary/50 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold text-lg">{offer.title}</h3>
                        {offer.metadata?.description && (
                          <p className="text-sm text-muted-foreground">{offer.metadata.description}</p>
                        )}
                        <div className="flex items-center gap-4">
                          <span className="text-primary font-bold text-lg">
                            {offer.price} {offer.token}
                          </span>
                          {offer.metadata?.interest && (
                            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                              {offer.metadata.interest}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        onClick={() => handleAcceptOffer(offer.id)}
                        disabled={accepting === offer.id}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        {accepting === offer.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Accepting...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Accept
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default UserNode;
