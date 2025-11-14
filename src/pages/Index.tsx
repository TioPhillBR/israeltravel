import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { TravelGroups } from "@/components/TravelGroups";
import { Gallery } from "@/components/Gallery";
import { Testimonials } from "@/components/Testimonials";
import { AboutUs } from "@/components/AboutUs";
import { FAQ } from "@/components/FAQ";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { MobileNav } from "@/components/MobileNav";
import { FloatingButtons } from "@/components/FloatingButtons";


const Index = () => {
  return (
    <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pb-20 md:pb-0">
          <Hero />
          <TravelGroups />
          <Gallery />
          <Testimonials />
          <AboutUs />
          <FAQ />
          <ContactForm />
        </main>
        <Footer />
        <MobileNav />
        <FloatingButtons />
      </div>
  );
};

export default Index;
