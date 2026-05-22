import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Copy, Share2, QrCode } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function PaymentPage() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [selectedChain, setSelectedChain] = useState("BNB");

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const creator = creatorQuery.data;
  const isGift = window.location.pathname.includes("/gift/");
  const paymentUrl = `${window.location.origin}/pay/${params.username}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">
              {isGift ? "Send a Gift" : "Send Payment"}
            </h1>
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Form */}
          <Card className="crypto-card">
            <h2 className="text-xl font-semibold mb-6">
              {isGift ? "Gift Details" : "Payment Details"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">To</label>
                <div className="mt-2 p-3 bg-card rounded-lg border border-border">
                  <p className="font-semibold">@{params.username}</p>
                  {creator?.email && (
                    <p className="text-sm text-muted-foreground">{creator.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">Amount</label>
                <div className="mt-2 flex gap-2">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-crypto"
                  />
                  <select
                    value={selectedChain}
                    onChange={(e) => setSelectedChain(e.target.value)}
                    className="input-crypto"
                  >
                    <option>BNB</option>
                    <option>USDT</option>
                    <option>SOL</option>
                  </select>
                </div>
              </div>

              {isGift && (
                <div>
                  <label className="text-sm text-muted-foreground">Message (Optional)</label>
                  <textarea
                    placeholder="Add a personal message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="input-crypto mt-2 min-h-[100px] resize-none"
                  />
                </div>
              )}

              <div>
                <label className="text-sm text-muted-foreground">Network</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Button
                    variant={selectedChain === "BNB" ? "default" : "outline"}
                    className={selectedChain === "BNB" ? "btn-primary" : ""}
                    onClick={() => setSelectedChain("BNB")}
                  >
                    BNB Chain
                  </Button>
                  <Button
                    variant={selectedChain === "SOLANA" ? "default" : "outline"}
                    className={selectedChain === "SOLANA" ? "btn-primary" : ""}
                    onClick={() => setSelectedChain("SOLANA")}
                  >
                    Solana
                  </Button>
                </div>
              </div>

              <Button className="btn-primary w-full mt-6" size="lg">
                {isGift ? "Send Gift" : "Send Payment"}
              </Button>
            </div>
          </Card>

          {/* QR Code & Share */}
          <div className="space-y-6">
            <Card className="crypto-card">
              <h2 className="text-xl font-semibold mb-6">QR Code</h2>
              <div className="bg-white p-6 rounded-lg flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <QrCode className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">QR code will appear here</p>
                </div>
              </div>
            </Card>

            <Card className="crypto-card">
              <h2 className="text-xl font-semibold mb-4">Share Payment Link</h2>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={paymentUrl}
                    readOnly
                    className="input-crypto flex-1 font-mono text-sm"
                  />
                  <Button variant="outline" size="icon">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Twitter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Discord
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="crypto-card bg-accent/5 border-accent/20">
              <h3 className="font-semibold text-accent mb-2">💡 Tip</h3>
              <p className="text-sm text-muted-foreground">
                {isGift
                  ? "Share your gift link on social media to receive support from your community"
                  : "Generate a payment link to receive payments from customers"}
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
