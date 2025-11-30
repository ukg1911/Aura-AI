import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Loader2, Sparkles } from "lucide-react";

interface CreateCampaignModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const INTERESTS = ["Tech", "Finance", "Health", "Gaming", "Fashion", "Food"];

export const CreateCampaignModal = ({ open, onOpenChange, onSuccess }: CreateCampaignModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    targetAudience: [] as string[],
    bidPerView: "",
    adContent: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.createOffer({
        title: formData.title,
        price: parseFloat(formData.bidPerView),
        token: "ADA",
        metadata: {
          targetAudience: formData.targetAudience,
          description: formData.adContent,
          interest: formData.targetAudience[0] || "general",
        },
      });

      toast({
        title: "Campaign Created! 🚀",
        description: "Your campaign is now live and reaching users.",
      });

      onSuccess();
      onOpenChange(false);
      setFormData({ title: "", targetAudience: [], bidPerView: "", adContent: "" });
    } catch (error: any) {
      toast({
        title: "Failed to create campaign",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      targetAudience: prev.targetAudience.includes(interest)
        ? prev.targetAudience.filter(i => i !== interest)
        : [...prev.targetAudience, interest]
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-primary/20 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Create New Campaign
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Campaign Title</Label>
            <Input
              id="title"
              placeholder="Enter campaign name..."
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-2">
            <Label>Target Audience</Label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <Button
                  key={interest}
                  type="button"
                  variant={formData.targetAudience.includes(interest) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleInterest(interest)}
                  className="rounded-full"
                >
                  {interest}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bid">Bid Per View (ADA)</Label>
            <Input
              id="bid"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.bidPerView}
              onChange={(e) => setFormData(prev => ({ ...prev, bidPerView: e.target.value }))}
              required
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Ad Content</Label>
            <Textarea
              id="content"
              placeholder="Describe your ad content..."
              value={formData.adContent}
              onChange={(e) => setFormData(prev => ({ ...prev, adContent: e.target.value }))}
              required
              className="bg-secondary border-border min-h-[120px]"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Launching...
                </>
              ) : (
                "Launch Campaign"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
