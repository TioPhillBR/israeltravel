import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Package, Image, Video, Mail, FileText, Users, Plane, HelpCircle, Building2, Share2, ExternalLink, Calculator, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.avif";
import { useAuth } from "@/hooks/useAuth";

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading, signOut } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
      toast.error("Você precisa estar logado para acessar esta página");
    }
    
    if (!isLoading && user && !isAdmin) {
      navigate("/");
      toast.error("Você não tem permissão para acessar esta página");
    }
  }, [user, isAdmin, isLoading, navigate]);

  const handleLogout = async () => {
    await signOut();
    toast.success("Logout realizado com sucesso!");
  };

  if (isLoading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Israel Travel" className="h-10" />
            <h1 className="text-xl font-bold">Painel Administrativo</h1>
          </div>
          <Button variant="ghost" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Gerenciar Conteúdo</h2>
          <Button
            variant="outline"
            onClick={() => window.open("/", "_blank")}
            className="gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            Ver Site
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/grupos")}
          >
            <Package className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Grupos de Viagem</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/galeria")}
          >
            <Image className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Galeria</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/depoimentos")}
          >
            <Video className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Depoimentos</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/leads")}
          >
            <Mail className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Mensagens de Contato</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/passagens")}
          >
            <Plane className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Passagens Aéreas</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/paginas")}
          >
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Páginas</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/usuarios")}
          >
            <Users className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Usuários</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/faqs")}
          >
            <HelpCircle className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">FAQs</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/empresa")}
          >
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Informações da Empresa</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/redes-sociais")}
          >
            <Share2 className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Redes Sociais</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/calculadora")}
          >
            <Calculator className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Calculadora de Custo</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/gestao-grupos")}
          >
            <Users className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Gestão de Grupos</span>
          </Button>

          <Button
            variant="outline"
            className="h-32 flex flex-col items-center justify-center gap-3 hover:shadow-medium transition-smooth"
            onClick={() => navigate("/admin/banners")}
          >
            <ImageIcon className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">Banners Rotativos</span>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Admin;
