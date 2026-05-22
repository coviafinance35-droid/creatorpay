import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, Gift, TrendingUp } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";

export default function CreatorGifting() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const giftsQuery = trpc.gifts.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0, limit: 100 },
    { enabled: !!creatorQuery.data?.id }
  );

  const gifts = giftsQuery.data || [];
  const totalGifts = gifts.reduce((sum: number, g: any) => sum + parseFloat(g.amount || "0"), 0);
  const uniqueGifters = new Set(gifts.map((g: any) => g.fromUsername)).size;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Creator Gifting</h1>
          </div>
          <Button onClick={() => setLocation(`/dashboard/${params.username}`)}>
            Dashboard
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Receive Tips & Gifts</h2>
          <p className="text-muted-foreground">Share your gift link with supporters on BSC and Solana</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Total Gifts</h3>
              <Gift className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${totalGifts.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-2">{gifts.length} gifts received</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Unique Gifters</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{uniqueGifters}</div>
            <p className="text-xs text-muted-foreground mt-2">Supporters</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Avg Gift</h3>
              <Send className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${(totalGifts / Math.max(gifts.length, 1)).toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-2">Per gift</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="crypto-card">
            <h3 className="text-lg font-semibold mb-4">Share Your Gift Link</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Gift Link</label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={`https://creatorpay.io/gift/${params.username}`}
                    readOnly
                    className="input-crypto flex-1"
                  />
                  <Button variant="outline" size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button className="btn-primary" size="sm">
                  Copy Link
                </Button>
                <Button className="btn-primary" size="sm">
                  Share on Twitter
                </Button>
              </div>
            </div>
          </Card>

          <Card className="crypto-card">
            <h3 className="text-lg font-semibold mb-4">Supported Chains</h3>
            <div className="space-y-3">
              <div className="p-4 bg-card rounded-lg border border-border">
                <h4 className="font-semibold text-accent mb-2">BNB Chain</h4>
                <p className="text-sm text-muted-foreground">Fast, low-fee gifts on BSC</p>
              </div>
              <div className="p-4 bg-card rounded-lg border border-border">
                <h4 className="font-semibold text-accent mb-2">Solana</h4>
                <p className="text-sm text-muted-foreground">Ultra-fast gifts on Solana</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="crypto-card mt-6">
          <h3 className="text-lg font-semibold mb-4">Recent Gifts</h3>
          {gifts.length > 0 ? (
            <div className="space-y-3">
              {gifts.slice(0, 10).map((gift: any) => (
                <div key={gift.id} className="flex items-center justify-between pb-3 border-b border-border last:border-b-0">
                  <div>
                    <p className="font-semibold">{gift.fromUsername || "Anonymous"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(gift.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-accent">{parseFloat(gift.amount).toFixed(2)} {gift.currency}</p>
                    <span className="badge-success text-xs">{gift.chainType}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-6">No gifts yet</p>
          )}
        </Card>
      </div>
    </div>
  );
}
