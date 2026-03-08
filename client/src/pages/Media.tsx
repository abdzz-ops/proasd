import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui";
import { useMedia } from "@/hooks/use-media";
import { Play } from "lucide-react";

export default function Media() {
  const { data: media, isLoading } = useMedia();

  // Helper to extract youtube ID
  const getYoutubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
    return match ? match[1] : null;
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold text-white mb-4">Media Showcase</h1>
          <p className="text-white/50 text-lg">Watch our latest montages and view our GFX portfolio.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="aspect-video animate-pulse bg-white/5" />
            <Card className="aspect-video animate-pulse bg-white/5" />
          </div>
        ) : media?.length === 0 ? (
          <div className="text-center py-24 glass-panel rounded-3xl">
            <Play className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/50 text-lg">No media uploaded yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {media?.map((item) => {
              const ytId = item.type === "video" ? getYoutubeId(item.url) : null;
              
              return (
                <Card key={item.id} className="overflow-hidden bg-white/5 border-white/10 group">
                  {item.type === "video" ? (
                    <div className="aspect-video w-full bg-black">
                      {ytId ? (
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube.com/embed/${ytId}`}
                          title={item.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <a href={item.url} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center hover:bg-white/5 transition-colors">
                          <Play className="w-12 h-12 text-white/50 mb-2" />
                          <span className="text-white/70">Watch external video</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-video w-full overflow-hidden">
                      <img 
                        src={item.url} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                    {item.description && (
                      <p className="text-white/60 text-sm">{item.description}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
