import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus, QrCode, Copy } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";

export default function PaymentLinks() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const paymentLinksQuery = trpc.paymentLinks.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const paymentLinks = paymentLinksQuery.data || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Payment Links</h1>
          </div>
          <Button onClick={() => setLocation(`/wallet/${params.username}`)}>
            Back to Wallet
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold mb-2">Create Payment Links</h2>
            <p className="text-muted-foreground">Generate shareable payment pages with QR codes</p>
          </div>
          <Button className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            New Payment Link
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {paymentLinks.length > 0 ? (
            paymentLinks.map((link: any) => (
              <Card key={link.id} className="crypto-card">
                <h3 className="text-lg font-semibold mb-2">{link.title || "Untitled"}</h3>
                <p className="text-muted-foreground text-sm mb-4">{link.description}</p>
                
                <div className="bg-card p-4 rounded-lg mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Payment Link</p>
                  <p className="font-mono text-sm break-all">{link.slug}</p>
                </div>

                {link.amount && (
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground">Amount</p>
                    <p className="text-2xl font-bold text-accent">{link.amount} {link.currency}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" size="sm">
                    <QrCode className="w-4 h-4 mr-2" />
                    QR Code
                  </Button>
                  <Button variant="outline" className="flex-1" size="sm">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="crypto-card col-span-full text-center py-12">
              <p className="text-muted-foreground mb-4">No payment links yet</p>
              <Button className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Link
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
