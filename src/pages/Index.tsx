import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { TravelGroups } from "@/components/TravelGroups";
import { Gallery } from "@/components/Gallery";
import { Testimonials } from "@/components/Testimonials";
import { AboutUs } from "@/components/AboutUs";
import { FAQ } from "@/components/FAQ";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";


const Index = () => {
  return (
    <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <Hero />
          <TravelGroups />
          <Gallery />
          <Testimonials />
          <AboutUs />
          <FAQ />
          <ContactForm />
        </main>
        <Footer />
      </div>
  );
};

export default Index;
