import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus, Webhook, Key, Zap } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Automation() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const webhooksQuery = trpc.webhooks.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const apiKeysQuery = trpc.apiKeys.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const webhooks = webhooksQuery.data || [];
  const apiKeys = apiKeysQuery.data || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Automation</h1>
          </div>
          <Button onClick={() => setLocation(`/dashboard/${params.username}`)}>
            Dashboard
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <h2 className="text-3xl font-bold mb-2">Automation Infrastructure</h2>
        <p className="text-muted-foreground mb-8">Manage webhooks, API keys, and automation rules</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Webhooks</h3>
              <Button size="sm" className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Webhook
              </Button>
            </div>
            <Card className="crypto-card">
              {webhooks.length > 0 ? (
                <div className="space-y-3">
                  {webhooks.map((webhook: any) => (
                    <div key={webhook.id} className="p-3 bg-card rounded-lg border border-border">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-mono text-sm break-all">{webhook.url}</p>
                          <p className="text-xs text-muted-foreground mt-1">{webhook.events.length} events</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Webhook className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">No webhooks configured</p>
                </div>
              )}
            </Card>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">API Keys</h3>
              <Button size="sm" className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Generate Key
              </Button>
            </div>
            <Card className="crypto-card">
              {apiKeys.length > 0 ? (
                <div className="space-y-3">
                  {apiKeys.map((apiKey: any) => (
                    <div key={apiKey.id} className="p-3 bg-card rounded-lg border border-border">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-mono text-sm">{apiKey.key.substring(0, 10)}...{apiKey.key.substring(apiKey.key.length - 4)}</p>
                          <p className="text-xs text-muted-foreground mt-1">{apiKey.name || "Unnamed"}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Key className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">No API keys generated</p>
                </div>
              )}
            </Card>
          </div>
        </div>

        <Card className="crypto-card mt-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Automation Rules
          </h3>
          <div className="space-y-3">
            <div className="p-4 bg-card rounded-lg border border-border">
              <h4 className="font-semibold mb-2">Payment Automation</h4>
              <p className="text-sm text-muted-foreground mb-3">Automatically process payments when conditions are met</p>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
            <div className="p-4 bg-card rounded-lg border border-border">
              <h4 className="font-semibold mb-2">Campaign Automation</h4>
              <p className="text-sm text-muted-foreground mb-3">Auto-pause campaigns when budget is reached</p>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
            <div className="p-4 bg-card rounded-lg border border-border">
              <h4 className="font-semibold mb-2">Notification Rules</h4>
              <p className="text-sm text-muted-foreground mb-3">Customize when you receive alerts</p>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
