import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Play } from "lucide-react";

export const Testimonials = () => {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  
  const { data: testimonials, isLoading } = useQuery({
    queryKey: ["testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const getYouTubeId = (url: string) => {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[7].length === 11 ? match[7] : null;
  };

  if (isLoading || !testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <>
      <section id="depoimentos" className="py-20 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Depoimentos</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Veja o que nossos viajantes têm a dizer
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => {
              const videoId = getYouTubeId(testimonial.video_url);
              const thumbnailUrl = testimonial.thumbnail_url || 
                (videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '');
              
              return (
                <div
                  key={testimonial.id}
                  className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group shadow-medium hover:shadow-large transition-smooth animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => setSelectedVideo(testimonial.video_url)}
                >
                  {thumbnailUrl && (
                    <img
                      src={thumbnailUrl}
                      alt={testimonial.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <div className="bg-white/90 rounded-full p-4 group-hover:bg-primary group-hover:text-white transition-colors">
                      <Play className="h-8 w-8" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                    <h3 className="text-white font-semibold">{testimonial.title}</h3>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl w-full p-0">
          {selectedVideo && (
            <div className="aspect-video">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${getYouTubeId(selectedVideo)}`}
                title="Depoimento"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
