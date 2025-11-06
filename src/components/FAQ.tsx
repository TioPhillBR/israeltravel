import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const FAQ = () => {
  const faqs = [
    {
      question: "Preciso de visto para viajar para Israel?",
      answer: "Brasileiros não precisam de visto para entrar em Israel para turismo por até 90 dias. É necessário apenas passaporte válido com no mínimo 6 meses de validade."
    },
    {
      question: "Qual a melhor época para visitar Israel?",
      answer: "As melhores épocas são primavera (março a maio) e outono (setembro a novembro), com temperaturas agradáveis e menos chuvas. O verão pode ser muito quente, especialmente em Jerusalém e no Mar Morto."
    },
    {
      question: "Quanto tempo dura a viagem?",
      answer: "Nossos pacotes geralmente têm duração de 10 a 12 dias, permitindo conhecer os principais pontos turísticos de Israel com tranquilidade, incluindo Jerusalém, Tel Aviv, Galileia, Nazaré e o Mar Morto."
    },
    {
      question: "O que está incluído no pacote?",
      answer: "Nossos pacotes incluem hospedagem em hotéis confortáveis, transporte em ônibus climatizado, guia brasileiro experiente, seguro viagem, café da manhã diário e entrada nos principais pontos turísticos. Alimentação adicional e passagens aéreas podem ser incluídas conforme o pacote escolhido."
    },
    {
      question: "Como funcionam os pagamentos?",
      answer: "Oferecemos diversas formas de pagamento facilitadas, incluindo parcelamento em até 12x no cartão de crédito, PIX com desconto à vista, e planos personalizados. Entre em contato para conhecer as melhores condições."
    },
    {
      question: "É seguro viajar para Israel?",
      answer: "Sim! Israel é um país muito seguro para turistas, com excelente infraestrutura turística. Viajamos sempre com guias experientes que conhecem bem o país e mantemos contato constante com as autoridades locais para garantir a segurança do grupo."
    },
    {
      question: "Qual idioma é falado em Israel?",
      answer: "Os idiomas oficiais são hebraico e árabe. No entanto, o inglês é amplamente falado, especialmente em áreas turísticas. Nossos grupos viajam sempre com guia brasileiro, então você não precisa se preocupar com a barreira do idioma."
    },
    {
      question: "Preciso tomar alguma vacina?",
      answer: "Não há vacinas obrigatórias para entrar em Israel. No entanto, recomendamos estar com a carteira de vacinação em dia, incluindo vacinas de rotina. Consulte seu médico antes da viagem para orientações personalizadas."
    },
    {
      question: "Qual moeda é usada em Israel?",
      answer: "A moeda oficial é o Novo Shekel Israelense (ILS ou ₪). Recomendamos levar dólares americanos ou euros para trocar no país, pois geralmente oferecem melhor taxa de câmbio. Cartões de crédito são amplamente aceitos."
    },
    {
      question: "Posso estender minha estadia ou personalizar o roteiro?",
      answer: "Sim! Oferecemos a possibilidade de extensão de viagem e personalização de roteiros. Entre em contato conosco para discutir suas preferências e criarmos um pacote sob medida para você."
    }
  ];

  return (
    <section id="faq" className="py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Perguntas Frequentes
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tire suas dúvidas sobre viagens para Israel
          </p>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: "200ms" }}>
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-card border rounded-lg px-6 shadow-medium hover:shadow-large transition-smooth"
              >
                <AccordionTrigger className="text-left hover:no-underline py-6">
                  <span className="text-lg font-semibold pr-4">
                    {faq.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="text-center mt-12 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <p className="text-muted-foreground mb-4">
            Não encontrou a resposta que procurava?
          </p>
          <a href="#contato">
            <button className="hero-gradient px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
              Entre em Contato
            </button>
          </a>
        </div>
      </div>
    </section>
  );
};
