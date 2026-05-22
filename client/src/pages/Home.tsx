import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Wallet, Link as LinkIcon, TrendingUp, Zap, Send, Settings, Image as ImageIcon, Code } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Wallet,
      title: "Creator Wallet",
      description: "Manage USDT, BNB, and Solana balances with instant updates via Privy and NOWPayments.",
      href: "/wallet/demo",
    },
    {
      icon: LinkIcon,
      title: "Payment Links",
      description: "Generate shareable payment pages with QR codes using username-based URLs.",
      href: "/payment-links/demo",
    },
    {
      icon: TrendingUp,
      title: "Creator Dashboard",
      description: "Real-time earnings analytics, payment history, and AI-powered growth insights.",
      href: "/dashboard/demo",
    },
    {
      icon: Zap,
      title: "Ad Funding",
      description: "Campaign funding wallet with low-fee transfers and creator payout system.",
      href: "/ad-funding/demo",
    },
    {
      icon: Send,
      title: "Creator Gifting",
      description: "Fast tipping via username with instant notifications on BSC and Solana.",
      href: "/gifting/demo",
    },
    {
      icon: Settings,
      title: "Automation",
      description: "Webhook triggers, payment automation, and comprehensive event logs.",
      href: "/automation/demo",
    },
    {
      icon: ImageIcon,
      title: "Media Infrastructure",
      description: "Profile uploads, campaign banners, and S3 CDN delivery with Cloudinary optimization.",
      href: "/media/demo",
    },
    {
      icon: Code,
      title: "Smart Contracts",
      description: "BNB smart contract deployment, event listeners, and verification guides.",
      href: "/smart-contracts",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="container flex items-center justify-between h-16">
          <div className="text-2xl font-bold gradient-accent">CreatorPay</div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/dashboard/demo")}
            >
              Dashboard
            </Button>
            <Button
              variant="default"
              onClick={() => setLocation("/wallet/demo")}
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32 border-b border-border">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="hero-text text-balance">
                Onchain Creator <span className="gradient-accent">Monetization</span> Made Simple
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                CreatorPay is the complete Web3 infrastructure for creators, streamers, and influencers to manage crypto payments, gifting, and ad funding with zero complexity.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="btn-primary"
                onClick={() => setLocation("/wallet/demo")}
              >
                Launch Creator Wallet <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setLocation("/dashboard/demo")}
              >
                View Dashboard
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-8 text-center">
              <div className="stat-box">
                <div className="stat-value">7</div>
                <div className="stat-label">Core Systems</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">3</div>
                <div className="stat-label">Blockchains</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">0%</div>
                <div className="stat-label">Auth Required</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32 border-b border-border">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Complete Creator Infrastructure</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything creators need to manage payments, campaigns, and monetization on Web3.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="crypto-card cursor-pointer hover:glow-accent group"
                  onClick={() => setLocation(feature.href)}
                >
                  <div className="flex flex-col h-full">
                    <div className="mb-4 p-3 bg-accent/10 rounded-lg w-fit group-hover:bg-accent/20 transition-colors">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground flex-grow">{feature.description}</p>
                    <div className="mt-4 flex items-center text-accent text-sm font-semibold">
                      Explore <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blockchain Support Section */}
      <section className="py-20 md:py-32 border-b border-border">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Multi-Chain Support</h2>
            <p className="text-lg text-muted-foreground">
              Deploy across BNB Chain, Solana, and Ethereum for maximum flexibility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "BNB Chain",
                features: ["Low fees", "Smart contracts", "Fast transactions"],
              },
              {
                name: "Solana",
                features: ["Ultra-fast", "Minimal costs", "High throughput"],
              },
              {
                name: "Ethereum",
                features: ["Largest ecosystem", "DeFi integration", "Proven security"],
              },
            ].map((chain, idx) => (
              <Card key={idx} className="crypto-card text-center">
                <h3 className="text-2xl font-bold mb-4 text-accent">{chain.name}</h3>
                <ul className="space-y-2 text-muted-foreground">
                  {chain.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-accent" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 md:py-32 border-b border-border">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">How It Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: 1, title: "Create Profile", desc: "Set up your creator profile with wallet addresses" },
              { step: 2, title: "Generate Links", desc: "Create payment links and QR codes instantly" },
              { step: 3, title: "Receive Payments", desc: "Accept tips, gifts, and campaign payouts" },
              { step: 4, title: "Monitor Analytics", desc: "Track earnings with real-time dashboards" },
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <Card className="crypto-card text-center">
                  <div className="w-12 h-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Card>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-accent/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center space-y-8 crypto-card">
            <h2 className="text-4xl md:text-5xl font-bold">Ready to Monetize?</h2>
            <p className="text-lg text-muted-foreground">
              Start accepting crypto payments today. No authentication required, fully public, and completely free to use.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="btn-primary"
                onClick={() => setLocation("/wallet/demo")}
              >
                Launch Now <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setLocation("/smart-contracts")}
              >
                View Smart Contracts
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-card/50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4 gradient-accent">CreatorPay</h3>
              <p className="text-sm text-muted-foreground">
                Onchain creator economy infrastructure for the Web3 generation.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-accent transition-colors">Creator Wallet</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Payment Links</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Dashboard</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-accent transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">API Docs</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Smart Contracts</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-accent transition-colors">Discord</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">GitHub</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 flex items-center justify-between text-sm text-muted-foreground">
            <p>&copy; 2026 CreatorPay. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-accent transition-colors">Privacy</a>
              <a href="#" className="hover:text-accent transition-colors">Terms</a>
              <a href="#" className="hover:text-accent transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
