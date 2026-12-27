import { Carousel, Testimonial } from "@geminexus/reactify";

const testimonials = [
  {
    quote:
      "Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã. Cada pedido mostra o próximo passo.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
];

export default function TestimonialCarousel() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Troca a cada 6 s; para com o mouse ou o foco em cima e pelo botão de pausa. */}
      <Carousel label="Depoimentos de clientes" autoplay={6000} loop arrows="none">
        {testimonials.map((testimonial) => (
          <Testimonial key={testimonial.name} {...testimonial} variant="tonal" size="lg" />
        ))}
      </Carousel>
    </div>
  );
}
