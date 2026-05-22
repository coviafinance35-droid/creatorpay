import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Upload, Image as ImageIcon, Trash2 } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";

export default function MediaInfra() {
  const params = useParams<{ username: string }>();
  const [, setLocation] = useLocation();

  const creatorQuery = trpc.creators.getByUsername.useQuery(
    { username: params.username || "demo" },
    { enabled: !!params.username }
  );

  const mediaQuery = trpc.media.getByCreatorId.useQuery(
    { creatorId: creatorQuery.data?.id || 0 },
    { enabled: !!creatorQuery.data?.id }
  );

  const media = mediaQuery.data || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold gradient-accent">Media Infrastructure</h1>
          </div>
          <Button onClick={() => setLocation(`/dashboard/${params.username}`)}>
            Dashboard
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <h2 className="text-3xl font-bold mb-2">Media Management</h2>
        <p className="text-muted-foreground mb-8">Upload and manage profile images, banners, and campaign assets</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="crypto-card border-2 border-dashed border-accent/30 flex items-center justify-center min-h-[200px] cursor-pointer hover:border-accent/50 transition-colors">
            <div className="text-center">
              <Upload className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="font-semibold">Upload Profile Image</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB</p>
            </div>
          </Card>

          <Card className="crypto-card border-2 border-dashed border-accent/30 flex items-center justify-center min-h-[200px] cursor-pointer hover:border-accent/50 transition-colors">
            <div className="text-center">
              <Upload className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="font-semibold">Upload Banner</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
            </div>
          </Card>

          <Card className="crypto-card border-2 border-dashed border-accent/30 flex items-center justify-center min-h-[200px] cursor-pointer hover:border-accent/50 transition-colors">
            <div className="text-center">
              <Upload className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="font-semibold">Upload Campaign Asset</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 20MB</p>
            </div>
          </Card>
        </div>

        <Card className="crypto-card">
          <h3 className="text-lg font-semibold mb-4">Your Media Files</h3>
          {media.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {media.map((file: any) => (
                <div key={file.id} className="bg-card rounded-lg border border-border p-4">
                  {file.url && (
                    <img src={file.url} alt={file.fileName} className="w-full h-32 object-cover rounded mb-3" />
                  )}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{file.fileName}</p>
                      <p className="text-xs text-muted-foreground">{file.type}</p>
                      <p className="text-xs text-muted-foreground mt-1">{(file.size || 0) / 1024 / 1024}MB</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ImageIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No media files uploaded yet</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
