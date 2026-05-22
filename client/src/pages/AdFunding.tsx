import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus, TrendingUp, Zap, DollarSign } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";

export default function AdFunding() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const campaignsQuery = trpc.campaigns.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const campaigns = campaignsQuery.data || [];
  const activeCampaigns = campaigns.filter((c: any) => c.status === "ACTIVE");
  const totalBudget = campaigns.reduce((sum: number, c: any) => sum + parseFloat(c.budget || "0"), 0);
  const totalSpent = campaigns.reduce((sum: number, c: any) => sum + parseFloat(c.spent || "0"), 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Ad Funding</h1>
          </div>
          <Button onClick={() => setLocation(`/dashboard/${params.username}`)}>
            Dashboard
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold mb-2">Campaign Funding</h2>
            <p className="text-muted-foreground">Manage your ad campaigns and funding</p>
          </div>
          <Button className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            New Campaign
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Total Budget</h3>
              <DollarSign className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${totalBudget.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-2">{campaigns.length} campaigns</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Total Spent</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${totalSpent.toFixed(2)}</div>
            <p className="text-xs text-accent mt-2">{((totalSpent / Math.max(totalBudget, 1)) * 100).toFixed(1)}% utilized</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Active Campaigns</h3>
              <Zap className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{activeCampaigns.length}</div>
            <p className="text-xs text-muted-foreground mt-2">Running now</p>
          </Card>
        </div>

        <Card className="crypto-card">
          <h3 className="text-lg font-semibold mb-4">Your Campaigns</h3>
          {campaigns.length > 0 ? (
            <div className="space-y-4">
              {campaigns.map((campaign: any) => (
                <div key={campaign.id} className="border-b border-border pb-4 last:border-b-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{campaign.title}</h4>
                      <p className="text-sm text-muted-foreground">{campaign.description}</p>
                    </div>
                    <span className={`badge-${
                      campaign.status === "ACTIVE" ? "success" :
                      campaign.status === "PAUSED" ? "warning" :
                      "pending"
                    }`}>
                      {campaign.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Budget</p>
                      <p className="font-semibold text-accent">${parseFloat(campaign.budget).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Spent</p>
                      <p className="font-semibold">${parseFloat(campaign.spent || "0").toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Remaining</p>
                      <p className="font-semibold text-accent">${(parseFloat(campaign.budget) - parseFloat(campaign.spent || "0")).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No campaigns yet</p>
              <Button className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Campaign
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
