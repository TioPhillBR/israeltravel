import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import GroupDetails from "./pages/GroupDetails";
import AboutPage from "./pages/AboutPage";
import GalleryPage from "./pages/GalleryPage";
import VirtualTourPage from "./pages/VirtualTourPage";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import AdminGroups from "./pages/AdminGroups";
import AdminGallery from "./pages/AdminGallery";
import AdminTestimonials from "./pages/AdminTestimonials";
import AdminLeads from "./pages/AdminLeads";
import AdminPages from "./pages/AdminPages";
import AdminUsers from "./pages/AdminUsers";
import AdminFlightLeads from "./pages/AdminFlightLeads";
import AdminFAQs from "./pages/AdminFAQs";
import AdminCompany from "./pages/AdminCompany";
import AdminSocialMedia from "./pages/AdminSocialMedia";
import AdminCostCalculator from "./pages/AdminCostCalculator";
import AdminGroupManagement from "./pages/AdminGroupManagement";
import AdminBanners from "./pages/AdminBanners";
import Profile from "./pages/Profile";
import FlightBookingPage from "./pages/FlightBookingPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/grupo/:id" element={<GroupDetails />} />
          <Route path="/quem-somos" element={<AboutPage />} />
          <Route path="/galeria" element={<GalleryPage />} />
          <Route path="/tour-virtual" element={<VirtualTourPage />} />
          <Route path="/passagens-aereas" element={<FlightBookingPage />} />
          <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />
          <Route path="/admin/grupos" element={<ProtectedRoute requireAdmin><AdminGroups /></ProtectedRoute>} />
          <Route path="/admin/galeria" element={<ProtectedRoute requireAdmin><AdminGallery /></ProtectedRoute>} />
          <Route path="/admin/depoimentos" element={<ProtectedRoute requireAdmin><AdminTestimonials /></ProtectedRoute>} />
          <Route path="/admin/leads" element={<ProtectedRoute requireAdmin><AdminLeads /></ProtectedRoute>} />
          <Route path="/admin/passagens" element={<ProtectedRoute requireAdmin><AdminFlightLeads /></ProtectedRoute>} />
          <Route path="/admin/paginas" element={<ProtectedRoute requireAdmin><AdminPages /></ProtectedRoute>} />
          <Route path="/admin/usuarios" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/faqs" element={<ProtectedRoute requireAdmin><AdminFAQs /></ProtectedRoute>} />
          <Route path="/admin/empresa" element={<ProtectedRoute requireAdmin><AdminCompany /></ProtectedRoute>} />
          <Route path="/admin/redes-sociais" element={<ProtectedRoute requireAdmin><AdminSocialMedia /></ProtectedRoute>} />
          <Route path="/admin/calculadora" element={<ProtectedRoute requireAdmin><AdminCostCalculator /></ProtectedRoute>} />
          <Route path="/admin/gestao-grupos" element={<ProtectedRoute requireAdmin><AdminGroupManagement /></ProtectedRoute>} />
          <Route path="/admin/banners" element={<ProtectedRoute requireAdmin><AdminBanners /></ProtectedRoute>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
