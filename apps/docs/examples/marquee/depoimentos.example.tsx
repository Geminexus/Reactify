import { Marquee, Testimonial } from "@geminexus/reactify";

const testimonials = [
  {
    quote: "Fechamos o mês dois dias antes.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto em falta.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
  },
  {
    quote: "Treinei a equipe nova em uma manhã.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
  },
  {
    quote: "Abrimos a terceira loja sem aumentar o administrativo.",
    name: "Rafael Nogueira",
    role: "Sócio, Rede Bom Preço",
  },
];

export default function TestimonialStrip() {
  return (
    // Cartões largos pedem uma volta mais lenta; o mouse em cima para a faixa
    // para dar tempo de ler.
    <Marquee
      duration={60}
      gap={1}
      aria-label="Depoimentos de clientes"
      // Os cartões da faixa ficam com a mesma altura.
      classNames={{ track: "items-stretch", item: "flex" }}
    >
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} className="w-80" />
      ))}
    </Marquee>
  );
}
