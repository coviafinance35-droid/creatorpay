import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Zap, Users, TrendingUp } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function BagsFM() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();
  const [tiktokHandle, setTiktokHandle] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [tokensToDistribute, setTokensToDistribute] = useState("");
  const [recipientCount, setRecipientCount] = useState("");
  const [claimId, setClaimId] = useState<string | null>(null);
  const [distributionId, setDistributionId] = useState<string | null>(null);

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const trendingTokensQuery = trpc.bagsfm.getTop5TrendingTokens.useQuery();

  const claimFeeMutation = trpc.bagsfm.claimTikTokFee.useMutation({
    onSuccess: (data) => {
      setClaimId(data.claimId);
      setTiktokHandle("");
      setFeeAmount("");
    },
  });

  const distributeMutation = trpc.bagsfm.distributeBotTokens.useMutation({
    onSuccess: (data) => {
      setDistributionId(data.distributionId);
      setTokensToDistribute("");
      setRecipientCount("");
    },
  });

  const handleClaimFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorQuery.data?.id || !tiktokHandle || !feeAmount) return;

    await claimFeeMutation.mutateAsync({
      creatorId: creatorQuery.data.id,
      tiktokHandle,
      amount: feeAmount,
    });
  };

  const handleDistribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorQuery.data?.id || !tokensToDistribute || !recipientCount) return;

    await distributeMutation.mutateAsync({
      creatorId: creatorQuery.data.id,
      tokensToDistribute,
      recipientCount: parseInt(recipientCount),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <h2 className="text-3xl font-bold mb-2">BagsFM Integration</h2>
        <p className="text-muted-foreground mb-8">
          TikTok creator fees, trending tokens, and bot token distribution
        </p>

        {/* Top 5 Trending Tokens */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-accent" />
            Top 5 Trending Tokens
          </h3>
          {trendingTokensQuery.isLoading ? (
            <p className="text-muted-foreground">Loading tokens...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {trendingTokensQuery.data?.tokens?.map((token: any) => (
                <Card key={token.id} className="crypto-card">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold">{token.symbol}</h4>
                      <p className="text-xs text-muted-foreground">{token.name}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price:</span>
                      <span className="font-medium">${token.priceUsd}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Trend Score:</span>
                      <span className="font-medium">{token.trendingScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">24h Volume:</span>
                      <span className="text-xs font-medium">
                        ${(parseInt(token.volume24h) / 1e9).toFixed(1)}B
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* TikTok Creator Fee Claim */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Zap className="w-6 h-6 text-accent" />
            TikTok Creator Fee Claim
          </h3>
          <Card className="crypto-card">
            <form onSubmit={handleClaimFee} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">TikTok Handle</label>
                <Input
                  placeholder="@your_tiktok_handle"
                  value={tiktokHandle}
                  onChange={(e) => setTiktokHandle(e.target.value)}
                  disabled={claimFeeMutation.isPending}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Fee Amount (USDT)</label>
                <Input
                  type="number"
                  placeholder="100.00"
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  disabled={claimFeeMutation.isPending}
                  step="0.01"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={claimFeeMutation.isPending || !tiktokHandle || !feeAmount}
              >
                {claimFeeMutation.isPending ? "Claiming..." : "Claim Fee"}
              </Button>

              {claimId && (
                <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg">
                  <p className="text-sm">
                    <span className="font-semibold">Claim ID:</span> {claimId}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Status: PENDING</p>
                </div>
              )}

              {claimFeeMutation.error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">Error: {claimFeeMutation.error.message}</p>
                </div>
              )}
            </form>
          </Card>
        </div>

        {/* Bot Token Distributor */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Users className="w-6 h-6 text-accent" />
            Bot Token Distributor
          </h3>
          <Card className="crypto-card">
            <form onSubmit={handleDistribute} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tokens to Distribute</label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={tokensToDistribute}
                  onChange={(e) => setTokensToDistribute(e.target.value)}
                  disabled={distributeMutation.isPending}
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Number of Recipients</label>
                <Input
                  type="number"
                  placeholder="100"
                  value={recipientCount}
                  onChange={(e) => setRecipientCount(e.target.value)}
                  disabled={distributeMutation.isPending}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={distributeMutation.isPending || !tokensToDistribute || !recipientCount}
              >
                {distributeMutation.isPending ? "Distributing..." : "Start Distribution"}
              </Button>

              {distributionId && (
                <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg">
                  <p className="text-sm">
                    <span className="font-semibold">Distribution ID:</span> {distributionId}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Status: PENDING</p>
                </div>
              )}

              {distributeMutation.error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">Error: {distributeMutation.error.message}</p>
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
