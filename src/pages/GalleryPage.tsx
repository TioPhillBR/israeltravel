import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";
import { Helmet } from "react-helmet";

const GalleryPage = () => {
  return (
    <>
      <Helmet>
        <title>Galeria de Fotos - Israel Travel</title>
        <meta name="description" content="Veja fotos incríveis de nossas viagens pela Terra Santa. Momentos inesquecíveis capturados em Jerusalém, Galileia, Mar Morto e mais." />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20">
          <Gallery />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default GalleryPage;
