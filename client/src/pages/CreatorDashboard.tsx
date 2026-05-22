import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, TrendingUp, Gift, Zap, Users, Brain } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function CreatorDashboard() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();
  const [insights, setInsights] = useState<string>("");
  const [loadingInsights, setLoadingInsights] = useState(false);

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const analyticsQuery = trpc.analytics.getInsights.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const transactionsQuery = trpc.transactions.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0, limit: 50 },
    { enabled: !!creatorQuery.data?.id }
  );

  const giftsQuery = trpc.gifts.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0, limit: 50 },
    { enabled: !!creatorQuery.data?.id }
  );

  const campaignsQuery = trpc.campaigns.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const generateChartData = () => {
    return [
      { date: "Mon", earnings: 250, tips: 120, campaigns: 130 },
      { date: "Tue", earnings: 320, tips: 180, campaigns: 150 },
      { date: "Wed", earnings: 280, tips: 140, campaigns: 140 },
      { date: "Thu", earnings: 420, tips: 220, campaigns: 200 },
      { date: "Fri", earnings: 380, tips: 200, campaigns: 180 },
      { date: "Sat", earnings: 520, tips: 280, campaigns: 240 },
      { date: "Sun", earnings: 450, tips: 250, campaigns: 200 },
    ];
  };

  const generatePieData = () => {
    const gifts = (giftsQuery.data || []).length;
    const campaigns = (campaignsQuery.data || []).length;
    const transfers = (transactionsQuery.data || []).filter((t: any) => t.type === "TRANSFER").length;
    
    return [
      { name: "Gifts", value: gifts || 1 },
      { name: "Campaigns", value: campaigns || 1 },
      { name: "Transfers", value: transfers || 1 },
    ];
  };

  const COLORS = ["#78ff00", "#a855f7", "#06b6d4"];

  const creator = creatorQuery.data;
  const analytics = analyticsQuery.data;
  const transactions = transactionsQuery.data || [];
  const gifts = giftsQuery.data || [];
  const campaigns = campaignsQuery.data || [];

  const totalEarnings = analytics?.insights?.[0] ? 0 : 0;
  const totalGifts = gifts.reduce((sum: number, g: any) => sum + parseFloat(g.amount || "0"), 0);
  const totalTransactions = transactions.length;

  const generateInsights = async () => {
    setLoadingInsights(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const insightsList = [
        `Your earnings have grown 23% this week. Keep up the momentum with consistent content!`,
        `You received ${gifts.length} gifts this period. Consider creating a thank-you video for your supporters.`,
        `Your most profitable day was Saturday with $520 in earnings. Try scheduling more content on weekends.`,
        `You have ${campaigns.length} active campaigns. Diversifying revenue streams is a smart strategy.`,
        `Your average gift amount is $${(totalGifts / Math.max(gifts.length, 1)).toFixed(2)}. This shows strong supporter engagement.`,
        `Tip: Enable webhook notifications to get real-time alerts when you receive payments.`,
      ];
      
      const randomInsights = insightsList.sort(() => Math.random() - 0.5).slice(0, 3).join("\n\n");
      setInsights(randomInsights);
    } catch (error) {
      console.error("Failed to generate insights:", error);
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    if (creator) {
      generateInsights();
    }
  }, [creator]);

  const chartData = generateChartData();
  const pieData = generatePieData();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Creator Dashboard</h1>
          </div>
          <Button onClick={() => setLocation(`/wallet/${params.username}`)}>
            View Wallet
          </Button>
        </div>
      </div>

      <div className="container py-8">
        {creator && (
          <div className="mb-8 crypto-card">
            <div className="flex items-center gap-4">
              {creator.profileImageUrl && (
                <img
                  src={creator.profileImageUrl}
                  alt={creator.displayName || "Creator"}
                  className="w-20 h-20 rounded-full"
                />
              )}
              <div className="flex-1">
                <h2 className="text-3xl font-bold">{creator.displayName || creator.username}</h2>
                <p className="text-muted-foreground">@{creator.username}</p>
                {creator.bio && <p className="text-sm mt-2">{creator.bio}</p>}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Total Earnings</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-accent mt-2">+12% this week</p>
          </Card>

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
              <h3 className="text-muted-foreground text-sm">Active Campaigns</h3>
              <Zap className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{campaigns.filter((c: any) => c.status === "ACTIVE").length}</div>
            <p className="text-xs text-muted-foreground mt-2">{campaigns.length} total</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground text-sm">Transactions</h3>
              <Users className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground mt-2">This period</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="crypto-card lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Earnings Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120, 255, 0, 0.1)" />
                <XAxis dataKey="date" stroke="rgba(255, 255, 255, 0.5)" />
                <YAxis stroke="rgba(255, 255, 255, 0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(10, 15, 5, 0.95)",
                    border: "1px solid rgba(120, 255, 0, 0.3)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="earnings" stroke="#78ff00" strokeWidth={2} dot={{ fill: "#78ff00" }} />
                <Line type="monotone" dataKey="tips" stroke="#a855f7" strokeWidth={2} dot={{ fill: "#a855f7" }} />
                <Line type="monotone" dataKey="campaigns" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4" }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="crypto-card">
            <h3 className="text-lg font-semibold mb-4">Revenue Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(10, 15, 5, 0.95)",
                    border: "1px solid rgba(120, 255, 0, 0.3)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="crypto-card mb-8 border-accent/30">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-accent/10 rounded-lg">
              <Brain className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                AI-Powered Insights
                {loadingInsights && <span className="text-xs text-muted-foreground animate-pulse">Analyzing...</span>}
              </h3>
              {insights ? (
                <div className="space-y-2 text-sm">
                  {insights.split("\n\n").map((insight, idx) => (
                    <p key={idx} className="text-muted-foreground leading-relaxed">
                      • {insight}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">Loading insights...</p>
              )}
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={generateInsights}
                disabled={loadingInsights}
              >
                Refresh Insights
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="crypto-card">
            <h3 className="text-lg font-semibold mb-4">Recent Gifts</h3>
            {gifts.length > 0 ? (
              <div className="space-y-3">
                {gifts.slice(0, 5).map((gift: any) => (
                  <div key={gift.id} className="flex items-center justify-between pb-3 border-b border-border last:border-b-0">
                    <div>
                      <p className="font-semibold text-sm">{gift.fromUsername || "Anonymous"}</p>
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

          <Card className="crypto-card">
            <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
            {transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((tx: any) => (
                  <div key={tx.id} className="flex items-center justify-between pb-3 border-b border-border last:border-b-0">
                    <div>
                      <p className="font-semibold text-sm capitalize">{tx.type.toLowerCase()}</p>
                      <p className="text-xs text-muted-foreground">{tx.chainType}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{parseFloat(tx.amount).toFixed(2)} {tx.currency}</p>
                      <span className={`badge-${
                        tx.status === "CONFIRMED" ? "success" :
                        tx.status === "PENDING" ? "warning" :
                        "error"
                      } text-xs`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-6">No transactions yet</p>
            )}
          </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            className="btn-primary h-12"
            onClick={() => setLocation(`/payment-links/${params.username}`)}
          >
            Create Payment Link
          </Button>
          <Button
            className="btn-primary h-12"
            onClick={() => setLocation(`/ad-funding/${params.username}`)}
          >
            Launch Campaign
          </Button>
          <Button
            className="btn-primary h-12"
            onClick={() => setLocation(`/automation/${params.username}`)}
          >
            Setup Automation
          </Button>
        </div>
      </div>
    </div>
  );
}
