import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Helmet } from "react-helmet";

const VirtualTourPage = () => {
  return (
    <>
      <Helmet>
        <title>Tour Virtual 360° - Jerusalem | Israel Travel</title>
        <meta name="description" content="Explore Jerusalém em 360° através do nosso tour virtual interativo. Visite os lugares sagrados da Terra Santa antes mesmo de viajar." />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="pt-20">
          {/* Header Section */}
          <section className="bg-gradient-to-b from-primary/10 to-background py-16">
            <div className="container mx-auto px-4">
              <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
                Tour Virtual 360°
              </h1>
              <p className="text-center text-muted-foreground max-w-2xl mx-auto">
                Explore Jerusalém e os lugares sagrados da Terra Santa através de uma experiência imersiva em 360°
              </p>
            </div>
          </section>

          {/* Virtual Tour Section */}
          <section className="py-12">
            <div className="container mx-auto px-4">
              <div className="relative w-full" style={{ height: "calc(100vh - 200px)", minHeight: "600px" }}>
                <iframe
                  src="https://www.p4panorama.com/panos/holyland-jerusalem-360-virtual-tour/"
                  className="w-full h-full rounded-lg shadow-elegant border border-border"
                  title="Tour Virtual 360° - Jerusalém"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
              
              <div className="mt-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Use o mouse ou toque na tela para navegar pelo tour 360°
                </p>
              </div>
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default VirtualTourPage;
