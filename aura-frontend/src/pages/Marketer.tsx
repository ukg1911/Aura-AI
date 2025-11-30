import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/MetricCard";
import { CreateCampaignModal } from "@/components/CreateCampaignModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api, Offer } from "@/lib/api";
import { TrendingUp, Users, DollarSign, Plus, Loader2 } from "lucide-react";

const Marketer = () => {
  const { toast } = useToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadOffers = async () => {
    try {
      const data = await api.getOffers();
      setOffers(data);
    } catch (error: any) {
      toast({
        title: "Failed to load campaigns",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const activeCampaigns = offers.filter(o => o.status === 'open').length;
  const totalBudget = offers.reduce((sum, o) => sum + (o.price || 0), 0).toFixed(2);

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold glow-text mb-2">Marketer Command Center</h1>
            <p className="text-muted-foreground">Manage your campaigns and track performance</p>
          </div>
          <Button
            onClick={() => setModalOpen(true)}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            size="lg"
          >
            <Plus className="w-5 h-5" />
            Create Campaign
          </Button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="Total Active Campaigns"
            value={activeCampaigns}
            icon={TrendingUp}
            trend="+12% from last week"
          />
          <MetricCard
            title="Total Reach"
            value="24.5K"
            icon={Users}
            trend="+18% from last week"
          />
          <MetricCard
            title="Budget Spent"
            value={`${totalBudget} ADA`}
            icon={DollarSign}
            trend="+8% from last week"
          />
        </div>

        {/* Active Campaigns */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Active Campaigns</h2>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : offers.length === 0 ? (
            <Card className="p-12 text-center glass border-dashed">
              <p className="text-muted-foreground mb-4">No campaigns yet</p>
              <Button onClick={() => setModalOpen(true)} variant="outline">
                Create Your First Campaign
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {offers.map((offer) => (
                <Card key={offer.id} className="p-6 glass hover:border-primary/50 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-semibold">{offer.title}</h3>
                        <Badge
                          variant={offer.status === 'open' ? 'default' : 'secondary'}
                          className="capitalize"
                        >
                          {offer.status}
                        </Badge>
                      </div>
                      {offer.metadata?.description && (
                        <p className="text-muted-foreground">{offer.metadata.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-primary font-semibold">
                          {offer.price} {offer.token}
                        </span>
                        {offer.metadata?.targetAudience && (
                          <span className="text-muted-foreground">
                            Target: {offer.metadata.targetAudience.join(", ")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateCampaignModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={loadOffers}
      />
    </Layout>
  );
};

export default Marketer;
