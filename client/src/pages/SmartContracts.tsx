import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Code, ExternalLink, Copy } from "lucide-react";
import { useLocation } from "wouter";

export default function SmartContracts() {
  const [, setLocation] = useLocation();

  const contracts = [
    {
      name: "CreatorPayment",
      address: "0x1234567890123456789012345678901234567890",
      network: "BNB Chain",
      functions: ["deposit", "withdraw", "transfer", "getBalance"],
    },
    {
      name: "CampaignFunding",
      address: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      network: "BNB Chain",
      functions: ["createCampaign", "fundCampaign", "claimPayout"],
    },
    {
      name: "CreatorGifting",
      address: "0xfedcbafedcbafedcbafedcbafedcbafedcbafed",
      network: "BNB Chain",
      functions: ["sendGift", "claimGift", "getGiftHistory"],
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Smart Contracts</h1>
          </div>
          <Button onClick={() => setLocation("/")}>
            Back
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <h2 className="text-3xl font-bold mb-2">BNB Chain Smart Contracts</h2>
        <p className="text-muted-foreground mb-8">Deployed contracts powering CreatorPay on BNB Chain</p>

        <div className="space-y-6">
          {contracts.map((contract, idx) => (
            <Card key={idx} className="crypto-card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Code className="w-5 h-5 text-accent" />
                    {contract.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{contract.network}</p>
                </div>
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View on BSCScan
                </Button>
              </div>

              <div className="bg-card p-4 rounded-lg mb-4">
                <p className="text-xs text-muted-foreground mb-2">Contract Address</p>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-sm flex-1 break-all">{contract.address}</code>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">Functions</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {contract.functions.map((fn, fidx) => (
                    <div key={fidx} className="bg-card p-2 rounded text-xs font-mono text-accent">
                      {fn}()
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="crypto-card mt-8">
          <h3 className="text-lg font-semibold mb-4">Integration Guide</h3>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">1. Get Contract ABI</h4>
              <p className="text-muted-foreground">Visit BSCScan and copy the contract ABI for each smart contract</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">2. Initialize Web3</h4>
              <code className="block bg-card p-3 rounded font-mono text-xs mt-2 overflow-x-auto">
                const web3 = new Web3('https://bsc-dataseed.binance.org')
              </code>
            </div>
            <div>
              <h4 className="font-semibold mb-2">3. Create Contract Instance</h4>
              <code className="block bg-card p-3 rounded font-mono text-xs mt-2 overflow-x-auto">
                const contract = new web3.eth.Contract(ABI, contractAddress)
              </code>
            </div>
            <div>
              <h4 className="font-semibold mb-2">4. Call Functions</h4>
              <code className="block bg-card p-3 rounded font-mono text-xs mt-2 overflow-x-auto">
                await contract.methods.deposit().send({'{from: userAddress}'})
              </code>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
