import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Copy, QrCode, Send, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { usePrivyWallet, formatWalletAddress } from "@/lib/privy-utils";

export default function CreatorWallet() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const { walletInfo, isConnected, isLoading, error, connectWallet, refreshBalance } = usePrivyWallet();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const walletsQuery = trpc.wallets.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const transactionsQuery = trpc.transactions.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0, limit: 20 },
    { enabled: !!creatorQuery.data?.id }
  );

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const creator = creatorQuery.data;
  const wallets = walletsQuery.data || [];
  const transactions = transactionsQuery.data || [];

  const totalUSDT = wallets.reduce((sum: number, w: any) => sum + parseFloat(w.usdtBalance || "0"), 0);
  const totalBNB = wallets.reduce((sum: number, w: any) => sum + parseFloat(w.bnbBalance || "0"), 0);
  const totalSOL = wallets.reduce((sum: number, w: any) => sum + parseFloat(w.solBalance || "0"), 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Creator Wallet</h1>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation(`/dashboard/${params.username}`)}
          >
            Dashboard
          </Button>
        </div>
      </div>

      <div className="container py-8">
        {/* Creator Info */}
        {creator && (
          <div className="mb-8 crypto-card">
            <div className="flex items-center gap-4 mb-4">
              {creator.profileImageUrl && (
                <img
                  src={creator.profileImageUrl}
                  alt={creator.displayName || "Creator"}
                  className="w-16 h-16 rounded-full"
                />
              )}
              <div>
                <h2 className="text-2xl font-bold">{creator.displayName || creator.username}</h2>
                <p className="text-muted-foreground">@{creator.username}</p>
                {creator.bio && <p className="text-sm mt-2">{creator.bio}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Balance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground">USDT Balance</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">${totalUSDT.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-2">{wallets.length} wallet(s)</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground">BNB Balance</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{totalBNB.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground mt-2">BNB Chain</p>
          </Card>

          <Card className="crypto-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-muted-foreground">SOL Balance</h3>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <div className="stat-value">{totalSOL.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground mt-2">Solana</p>
          </Card>
        </div>

        {/* Wallets */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4">Connected Wallets</h3>
          
          {/* Privy Wallet Connection */}
          {!isConnected && (
            <Card className="crypto-card mb-4 border-accent/50">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">Connect Your Wallet</h4>
                  <p className="text-sm text-muted-foreground mt-1">Connect via Privy to see live blockchain balances</p>
                </div>
                <Button
                  onClick={connectWallet}
                  disabled={isLoading}
                  variant="default"
                  size="sm"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  {isLoading ? "Connecting..." : "Connect Wallet"}
                </Button>
              </div>
              {error && <p className="text-xs text-destructive mt-2">{error}</p>}
            </Card>
          )}

          {isConnected && walletInfo && (
            <Card className="crypto-card mb-4 border-accent">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold">Privy Connected Wallet</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatWalletAddress(walletInfo.address, 8)} • {walletInfo.chainType}
                  </p>
                </div>
                <Button
                  onClick={refreshBalance}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                >
                  {isLoading ? "Updating..." : "Refresh Balance"}
                </Button>
              </div>
              {walletInfo.balance && (
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="stat-box">
                    <div className="stat-value text-base">${parseFloat(walletInfo.balance.usdtBalance || "0").toFixed(2)}</div>
                    <div className="stat-label">USDT</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value text-base">{parseFloat(walletInfo.balance.bnbBalance || "0").toFixed(4)}</div>
                    <div className="stat-label">BNB</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value text-base">{parseFloat(walletInfo.balance.solBalance || "0").toFixed(4)}</div>
                    <div className="stat-label">SOL</div>
                  </div>
                </div>
              )}
            </Card>
          )}

          <div className="space-y-4">
            {wallets.length > 0 ? (
              wallets.map((wallet: any) => (
                <Card key={wallet.id} className="crypto-card">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold">{wallet.chainType} Wallet</h4>
                      <p className="wallet-address">{wallet.address}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyAddress(wallet.address)}
                      title="Copy address"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="stat-box">
                      <div className="stat-value">${parseFloat(wallet.usdtBalance || "0").toFixed(2)}</div>
                      <div className="stat-label">USDT</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-value">{parseFloat(wallet.bnbBalance || "0").toFixed(4)}</div>
                      <div className="stat-label">BNB</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-value">{parseFloat(wallet.solBalance || "0").toFixed(4)}</div>
                      <div className="stat-label">SOL</div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button className="flex-1" variant="outline" size="sm">
                      <QrCode className="w-4 h-4 mr-2" />
                      QR Code
                    </Button>
                    <Button className="flex-1" variant="outline" size="sm">
                      <Send className="w-4 h-4 mr-2" />
                      Withdraw
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="crypto-card text-center py-8">
                <p className="text-muted-foreground">No wallets connected yet</p>
                <Button className="mt-4" onClick={() => setLocation(`/dashboard/${params.username}`)}>
                  Add Wallet
                </Button>
              </Card>
            )}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h3 className="text-2xl font-bold mb-4">Transaction History</h3>
          <Card className="crypto-card overflow-hidden">
            {transactions.length > 0 ? (
              <div className="divide-y divide-border">
                {transactions.map((tx: any) => (
                  <div key={tx.id} className="transaction-row">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-card rounded-lg">
                          {tx.type.includes("WITHDRAWAL") || tx.type.includes("TRANSFER") ? (
                            <TrendingDown className="w-4 h-4 text-destructive" />
                          ) : (
                            <TrendingUp className="w-4 h-4 text-accent" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold capitalize">{tx.type.toLowerCase()}</p>
                          <p className="text-sm text-muted-foreground">
                            {tx.chainType} • {new Date(tx.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {tx.type.includes("WITHDRAWAL") || tx.type.includes("TRANSFER") ? "-" : "+"}
                          {parseFloat(tx.amount).toFixed(2)} {tx.currency}
                        </p>
                        <p className="text-sm">
                          <span className={`badge-${
                            tx.status === "CONFIRMED" ? "success" :
                            tx.status === "PENDING" ? "pending" :
                            "error"
                          }`}>
                            {tx.status}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No transactions yet</p>
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            className="btn-primary h-12"
            onClick={() => setLocation(`/payment-links/${params.username}`)}
          >
            Create Payment Link
          </Button>
          <Button
            className="btn-primary h-12"
            onClick={() => setLocation(`/gifting/${params.username}`)}
          >
            Receive Tips & Gifts
          </Button>
        </div>
      </div>
    </div>
  );
}
