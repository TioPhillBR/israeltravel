import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, DollarSign, MapPin, Users, Clock, Check, X, CreditCard, FileText, Image as ImageIcon, Banknote, QrCode } from "lucide-react";
import whatsappLogo from "@/assets/whatsapp-logo.png";
const GroupDetails = () => {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const {
    data: group,
    isLoading
  } = useQuery({
    queryKey: ["travel-group", id],
    queryFn: async () => {
      const {
        data,
        error
      } = await (supabase as any).from("travel_groups").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    }
  });

  const { data: companyInfo } = useQuery({
    queryKey: ["company-info"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_info")
        .select("whatsapp")
        .single();
      if (error) throw error;
      return data;
    }
  });

  // Buscar contagem de participantes ativos
  const { data: participantsCount } = useQuery({
    queryKey: ["group-participants-count", id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("group_participants")
        .select("*", { count: "exact", head: true })
        .eq("group_id", id)
        .eq("status", "ativo");
      if (error) throw error;
      return count || 0;
    }
  });

  const vagasRestantes = group?.max_participants 
    ? Math.max(0, group.max_participants - (participantsCount || 0))
    : null;
  if (isLoading) {
    return <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p>Carregando...</p>
        </div>
      </div>;
  }
  if (!group) {
    return <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p>Grupo não encontrado</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Voltar para a página inicial
          </Button>
        </div>
      </div>;
  }
  return <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <Button variant="ghost" onClick={() => navigate("/")} className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          {group.image_url && <div className="aspect-video rounded-lg overflow-hidden mb-8 shadow-large">
              <img src={group.image_url} alt={group.title} className="w-full h-full object-cover" />
            </div>}

          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-4xl md:text-5xl font-bold">{group.title}</h1>
            <Badge variant={group.status === "open" ? "default" : "secondary"}>
              {group.status === "open" ? "Vagas Abertas" : "Esgotado"}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-6 mb-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>{group.year}</span>
            </div>
            {group.price && <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                <span className="text-2xl font-bold text-primary">
                  R$ {group.price.toLocaleString("pt-BR")}
                </span>
              </div>}
          </div>

          {/* Opções de Parcelamento */}
          {(group.installment_options && group.installment_options.length > 0) || group.installment_entry_percentage > 0 ? (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Opções de Parcelamento
                </h3>
                {/* Badge de juros */}
                <Badge 
                  variant={group.installment_has_interest ? "secondary" : "default"}
                  className={group.installment_has_interest 
                    ? "bg-orange-500/20 text-orange-600 border-orange-500/30" 
                    : "bg-green-500/20 text-green-600 border-green-500/30"
                  }
                >
                  {group.installment_has_interest ? "com juros" : "sem juros"}
                </Badge>
              </div>

              {/* Entrada, se configurada */}
              {group.installment_entry_percentage > 0 && group.installment_entry_value > 0 && (
                <div className="mb-3 p-3 bg-secondary/50 rounded-lg border border-primary/20">
                  <span className="text-sm text-muted-foreground">Entrada de </span>
                  <span className="font-semibold text-primary">
                    {group.installment_entry_percentage.toFixed(0)}%
                  </span>
                  <span className="text-sm text-muted-foreground"> = </span>
                  <span className="font-bold text-primary">
                    R$ {group.installment_entry_value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-sm text-muted-foreground"> + parcelas abaixo</span>
                </div>
              )}

              {/* Parcelas */}
              {group.installment_options && group.installment_options.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {group.installment_options.map((option: any, index: number) => (
                    <div 
                      key={index} 
                      className="bg-primary/10 border border-primary/30 rounded-lg px-4 py-2 text-sm"
                    >
                      <span className="font-semibold">{option.parcelas}x</span> de{" "}
                      <span className="text-primary font-bold">
                        R$ {option.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Observações do parcelamento */}
              {group.installment_notes && (
                <p className="mt-3 text-sm text-muted-foreground italic">
                  {group.installment_notes}
                </p>
              )}
            </div>
          ) : null}

          {group.description && <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Sobre a Viagem</h2>
              <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                {group.description}
              </p>
            </div>}

          {group.itinerary && <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Roteiro</h2>
              <div className="bg-secondary/30 rounded-lg p-6 prose prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{
              __html: group.itinerary
            }} />
              </div>
            </div>}

          <Separator className="my-12" />

          {/* Principais Lugares do Roteiro */}
          {group.destinations && group.destinations.length > 0 && <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Principais Lugares do Roteiro</h2>
              <div className="grid md:grid-cols-2 gap-3">
                {group.destinations.map((place: string, index: number) => <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                    <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium">{place}</span>
                  </div>)}
              </div>
            </div>}

          <Separator className="my-12" />

          {/* Banner Serviços Incluídos */}
          {group.services_banner_url && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Serviços Incluídos</h2>
              <div className="w-full rounded-lg overflow-hidden shadow-lg">
                <img 
                  src={group.services_banner_url} 
                  alt="Serviços Incluídos" 
                  className="w-full h-auto object-cover"
                  style={{ minHeight: '120px', maxHeight: '180px', objectFit: 'cover' }}
                />
              </div>
            </div>
          )}

          <Separator className="my-12" />

          {/* O que está incluído e não incluído */}
          {(group.included_items && group.included_items.length > 0 || group.not_included_items && group.not_included_items.length > 0) && <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">O que está incluído</h2>
              <div className="grid md:grid-cols-2 gap-8">
                {/* Incluído */}
                {group.included_items && group.included_items.length > 0 && <div>
                    <h3 className="text-lg font-semibold mb-4 text-green-600 dark:text-green-400">✓ Inclusos</h3>
                    <div className="space-y-3">
                      {group.included_items.map((item: string, index: number) => <div key={index} className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{item}</span>
                        </div>)}
                    </div>
                  </div>}

                {/* Não incluído */}
                {group.not_included_items && group.not_included_items.length > 0 && <div>
                    <h3 className="text-lg font-semibold mb-4 text-red-600 dark:text-red-400">✗ Não Inclusos</h3>
                    <div className="space-y-3">
                      {group.not_included_items.map((item: string, index: number) => <div key={index} className="flex items-start gap-3">
                          <X className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{item}</span>
                        </div>)}
                    </div>
                  </div>}
              </div>
            </div>}

          <Separator className="my-12" />

          {/* Formas de Pagamento */}
          {group.payment_methods && group.payment_methods.some((pm: any) => pm.enabled) && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Formas de Pagamento</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {group.payment_methods
                  .filter((pm: any) => pm.enabled)
                  .map((pm: any, index: number) => {
                    const icon = pm.method === "pix" ? QrCode : pm.method === "boleto" ? Banknote : CreditCard;
                    const IconComponent = icon;
                    const discountedPrice = group.price && pm.discount_percentage > 0 
                      ? group.price * (1 - pm.discount_percentage / 100)
                      : null;
                    
                    return (
                      <Card key={index} className={pm.discount_percentage > 0 ? "border-green-500/50 bg-green-500/5" : "border-primary/30"}>
                        <CardContent className="pt-6">
                          <div className="flex flex-col items-center text-center gap-3">
                            <IconComponent className={`h-10 w-10 ${pm.discount_percentage > 0 ? "text-green-600" : "text-primary"}`} />
                            <div>
                              <h3 className="font-semibold text-lg">{pm.label}</h3>
                              {pm.discount_percentage > 0 ? (
                                <div className="mt-2">
                                  <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
                                    {pm.discount_percentage}% de desconto
                                  </Badge>
                                  {discountedPrice && (
                                    <p className="mt-2">
                                      <span className="text-sm text-muted-foreground line-through">
                                        R$ {group.price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                                      </span>
                                      <br />
                                      <span className="text-xl font-bold text-green-600">
                                        R$ {discountedPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                                      </span>
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground mt-1">Valor integral</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          )}

          <Separator className="my-12" />

          {/* Cronograma Dia a Dia */}
          {group.daily_schedule && group.daily_schedule.length > 0 && <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Cronograma Dia a Dia</h2>
              <div className="space-y-4">
                {group.daily_schedule.map((day: any, index: number) => <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                            {day.day}
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-2">{day.title}</h3>
                          <div className="text-muted-foreground prose prose-sm max-w-none" dangerouslySetInnerHTML={{
                      __html: day.description
                    }} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>)}
              </div>
            </div>}

          <Separator className="my-12" />

          {/* Galeria de Fotos do Grupo */}
          {group.gallery_images && group.gallery_images.length > 0 && <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <ImageIcon className="h-6 w-6" />
                Galeria de Fotos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {group.gallery_images.map((image: any, index: number) => <div key={index} className="group relative">
                    <div className="aspect-video rounded-lg overflow-hidden shadow-medium hover:shadow-large transition-all">
                      <img src={typeof image === 'string' ? image : image.url} alt={typeof image === 'string' ? `Galeria ${index + 1}` : image.caption} className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />
                    </div>
                    {typeof image === 'object' && image.caption && <p className="mt-2 text-sm text-muted-foreground text-center px-2">
                        {image.caption}
                      </p>}
                  </div>)}
              </div>
            </div>}

          <Separator className="my-12" />


          {/* Depoimentos de Participantes */}
          {group.testimonials && group.testimonials.length > 0 && <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Depoimentos de Participantes</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {group.testimonials.map((testimonial: any, index: number) => <Card key={index}>
                    <CardContent className="pt-6">
                      {testimonial.youtube_url && <div className="aspect-video mb-4">
                          <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${testimonial.youtube_url.split('v=')[1]?.split('&')[0] || testimonial.youtube_url.split('/').pop()}`} title={testimonial.participant_name} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                        </div>}
                      <div className="font-semibold text-primary">{testimonial.participant_name}</div>
                      <p className="text-sm text-muted-foreground">{testimonial.caravan_name} - {testimonial.location}</p>
                    </CardContent>
                  </Card>)}
              </div>
            </div>}

          <Separator className="my-12" />

          {/* Informações Importantes */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Informações Importantes</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-3">
                    <Clock className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold mb-1">Duração</h3>
                      <p className="text-sm text-muted-foreground">10 dias / 9 noites</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-3">
                    <Users className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold mb-1">Grupo</h3>
                      <p className="text-sm text-muted-foreground">Máximo 45 pessoas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-3">
                    <MapPin className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold mb-1">Destinos</h3>
                      <p className="text-sm text-muted-foreground">20+ locais sagrados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Vagas Restantes */}
          {vagasRestantes !== null && (
            <div className="mb-6">
              <Badge 
                variant={vagasRestantes > 0 ? "default" : "secondary"}
                className={`text-base px-4 py-2 ${vagasRestantes > 0 ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
              >
                <Users className="h-4 w-4 mr-2" />
                {vagasRestantes > 0 
                  ? `${vagasRestantes} vaga${vagasRestantes !== 1 ? 's' : ''} restante${vagasRestantes !== 1 ? 's' : ''}`
                  : "Vagas esgotadas"
                }
              </Badge>
            </div>
          )}

          <div className="flex gap-4">
            {vagasRestantes === 0 ? (
              <Button size="lg" disabled className="bg-muted text-muted-foreground cursor-not-allowed">
                <X className="h-5 w-5 mr-2" />
                Vagas Esgotadas
              </Button>
            ) : (
              <Button size="lg" className="hero-gradient" onClick={() => {
                const whatsappNumber = companyInfo?.whatsapp?.replace(/\D/g, "") || "5511990063468";
                const message = encodeURIComponent(`Olá! Gostaria de mais informações sobre ${group.title}`);
                window.open(`https://wa.me/55${whatsappNumber}?text=${message}`, "_blank");
              }}>
                <img src={whatsappLogo} alt="" className="h-6 w-6 mr-2" />
                Quero Participar
              </Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>;
};
export default GroupDetails;