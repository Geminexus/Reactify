import { Card, Carousel } from "@geminexus/reactify";

const news = [
  {
    id: "frete",
    title: "Frete grátis acima de R$ 150",
    text: "Para todo o Sudeste, até o fim do mês.",
  },
  {
    id: "retirada",
    title: "Retirada na loja em 2 horas",
    text: "Compre pelo site e retire no balcão.",
  },
  {
    id: "garantia",
    title: "Garantia estendida de 12 meses",
    text: "Nos eletroportáteis da linha de cozinha.",
  },
  {
    id: "troca",
    title: "Troca sem custo em 30 dias",
    text: "O prazo conta a partir da entrega.",
  },
];

export default function StoreNews() {
  return (
    <Carousel
      label="Novidades da loja"
      // De cima para baixo: setas no topo e no pé, pontos ao lado.
      orientation="vertical"
      // Dois por vez; cada seta anda um.
      slidesPerView={2}
      step="slide"
      arrows="below"
      // A altura da área dos slides.
      className="mx-auto w-full max-w-md [--carousel-height:calc(var(--spacing)*88)]"
    >
      {news.map((item) => (
        <Card key={item.id} title={item.title}>
          {item.text}
        </Card>
      ))}
    </Carousel>
  );
}
