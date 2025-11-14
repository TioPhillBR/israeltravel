import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plane, MapPin, Calendar as CalendarIcon, Users, Baby, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const formSchema = z.object({
  origin: z.string().min(2, "Origem é obrigatória").max(100),
  destination: z.string().min(2, "Destino é obrigatório").max(100),
  departure_date: z.date({ required_error: "Data de embarque é obrigatória" }),
  return_date: z.date({ required_error: "Data de retorno é obrigatória" }),
  adults: z.number().min(1, "Pelo menos 1 adulto é necessário"),
  children: z.number().min(0).default(0),
  children_ages: z.string().optional(),
  name: z.string().min(2, "Nome é obrigatório").max(100),
  email: z.string().email("Email inválido").max(255),
  whatsapp: z.string().min(10, "WhatsApp é obrigatório").max(20),
}).refine((data) => data.return_date > data.departure_date, {
  message: "Data de retorno deve ser posterior à data de embarque",
  path: ["return_date"],
});

const FlightBookingPage = () => {
  const [childrenCount, setChildrenCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      origin: "",
      destination: "",
      adults: 1,
      children: 0,
      children_ages: "",
      name: "",
      email: "",
      whatsapp: "",
    },
  });

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const totalPeople = values.adults + values.children;
      
      const { error } = await supabase.from("flight_leads").insert({
        origin: values.origin,
        destination: values.destination,
        departure_date: format(values.departure_date, "yyyy-MM-dd"),
        return_date: format(values.return_date, "yyyy-MM-dd"),
        total_people: totalPeople,
        adults: values.adults,
        children: values.children,
        children_ages: values.children_ages || null,
        name: values.name,
        email: values.email,
        whatsapp: values.whatsapp,
      });

      if (error) throw error;

      toast.success("Orçamento solicitado com sucesso! Entraremos em contato em breve.");
      form.reset();
      setChildrenCount(0);
    } catch (error) {
      console.error("Error submitting flight lead:", error);
      toast.error("Erro ao enviar solicitação. Por favor, tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const watchChildren = form.watch("children");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Promotional Banner */}
      <section className="relative h-[400px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2000')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/60" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center text-white px-4">
          <Plane className="h-16 w-16 mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">Passagens Aéreas</h1>
          <p className="text-xl md:text-2xl text-center max-w-2xl">
            Encontre as melhores ofertas para sua viagem dos sonhos!
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12">
        {/* Booking Form Section */}
        <Card className="max-w-3xl mx-auto mb-12">
          <CardHeader>
            <CardTitle className="text-3xl text-center">FAÇA SEU ORÇAMENTO</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="origin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Origem</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Ex: São Paulo" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="destination"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destino</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Ex: Tel Aviv" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="departure_date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Data de Embarque</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: ptBR })
                                ) : (
                                  <span>Selecione a data</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="return_date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Data de Retorno</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: ptBR })
                                ) : (
                                  <span>Selecione a data</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="adults"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantos Adultos?</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="number"
                              min="1"
                              placeholder="1"
                              className="pl-10"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="children"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantas Crianças?</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Baby className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="number"
                              min="0"
                              placeholder="0"
                              className="pl-10"
                              {...field}
                              onChange={(e) => {
                                const value = parseInt(e.target.value) || 0;
                                field.onChange(value);
                                setChildrenCount(value);
                              }}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {watchChildren > 0 && (
                  <FormField
                    control={form.control}
                    name="children_ages"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Idades das Crianças</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ex: 5, 8, 12"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold mb-4">Seus Dados</h3>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome Completo</FormLabel>
                          <FormControl>
                            <Input placeholder="Seu nome" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="seu@email.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="whatsapp"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>WhatsApp</FormLabel>
                            <FormControl>
                              <Input placeholder="(11) 99999-9999" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "SOLICITAR ORÇAMENTO"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* WhatsApp Contact Section */}
        <Card className="max-w-md mx-auto bg-primary/5">
          <CardHeader>
            <CardTitle className="text-center text-2xl">DÚVIDAS?</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <MessageCircle className="h-16 w-16 mx-auto text-primary" />
            <p className="text-muted-foreground">
              Tem dúvidas sobre passagens aéreas? Fale conosco diretamente pelo WhatsApp!
            </p>
            <Button size="lg" asChild className="w-full">
              <a
                href="https://wa.me/5511999999999"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                CHAMAR NO WHATSAPP
              </a>
            </Button>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default FlightBookingPage;
