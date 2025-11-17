import logo from "@/assets/logo.avif";
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube, Linkedin, Twitter, MessageCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import * as Icons from "lucide-react";

export const Footer = () => {
  const { data: companyInfo } = useQuery({
    queryKey: ["company-info"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_info")
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: socialMedia = [] } = useQuery({
    queryKey: ["social-media"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("social_media")
        .select("*")
        .order("order_index");
      if (error) throw error;
      return data || [];
    },
  });

  const getIcon = (iconName: string) => {
    const Icon = (Icons as any)[iconName];
    return Icon ? <Icon className="h-5 w-5" /> : <Facebook className="h-5 w-5" />;
  };

  const getWhatsAppLink = (phone: string) => {
    let cleanNumber = phone.replace(/\D/g, '');
    
    // Ensure number starts with country code 55
    if (!cleanNumber.startsWith('55')) {
      cleanNumber = '55' + cleanNumber;
    }
    
    return `https://wa.me/${cleanNumber}`;
  };

  const getFullAddress = () => {
    if (!companyInfo) return null;
    
    const parts = [];
    
    // Logradouro e número
    if (companyInfo.logradouro) {
      let line = companyInfo.logradouro;
      if (companyInfo.numero) {
        line += `, ${companyInfo.numero}`;
      }
      if (companyInfo.complemento) {
        line += ` - ${companyInfo.complemento}`;
      }
      parts.push(line);
    }
    
    // Bairro
    if (companyInfo.bairro) {
      parts.push(companyInfo.bairro);
    }
    
    // Cidade e UF
    if (companyInfo.cidade || companyInfo.uf) {
      let cityLine = '';
      if (companyInfo.cidade) {
        cityLine = companyInfo.cidade;
      }
      if (companyInfo.uf) {
        cityLine += (cityLine ? ' - ' : '') + companyInfo.uf;
      }
      parts.push(cityLine);
    }
    
    // CEP
    if (companyInfo.cep) {
      const formattedCep = companyInfo.cep.replace(/(\d{5})(\d{3})/, '$1-$2');
      parts.push(`CEP: ${formattedCep}`);
    }
    
    return parts.length > 0 ? parts.join('<br />') : null;
  };

  const fullAddress = getFullAddress();

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <img src={logo} alt={companyInfo?.company_name || "Israel Travel"} className="h-12 mb-4" />
            <p className="text-sm text-muted-foreground">
              {companyInfo?.about || "Sua jornada à Terra Santa começa aqui. Experiências transformadoras desde 2010."}
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-4">Contato</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              {fullAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                  <span dangerouslySetInnerHTML={{ __html: fullAddress }} />
                </div>
              )}
              {companyInfo?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <span>{companyInfo.phone}</span>
                </div>
              )}
              {companyInfo?.whatsapp && (
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 flex-shrink-0" />
                  <a 
                    href={getWhatsAppLink(companyInfo.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    {companyInfo.whatsapp}
                  </a>
                </div>
              )}
              {companyInfo?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <span>{companyInfo.email}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4">Links Rápidos</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#grupos" className="hover:text-primary transition-colors">Próximos Grupos</a></li>
              <li><a href="#galeria" className="hover:text-primary transition-colors">Galeria</a></li>
              <li><a href="#depoimentos" className="hover:text-primary transition-colors">Depoimentos</a></li>
              <li><a href="#quem-somos" className="hover:text-primary transition-colors">Quem Somos</a></li>
              <li><a href="#contato" className="hover:text-primary transition-colors">Contato</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">Redes Sociais</h3>
            <div className="flex gap-4">
              {socialMedia.map((social: any) => (
                <a 
                  key={social.id}
                  href={social.url} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary hover:bg-primary hover:text-white transition-colors"
                  aria-label={social.platform}
                >
                  {getIcon(social.icon_name)}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {companyInfo?.company_name || "Israel Travel"}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};
