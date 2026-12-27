import { Avatar, Card, Rating } from "@geminexus/reactify";

const reviews = [
  {
    id: "r1",
    author: "Marina Duarte",
    date: "18 de março",
    score: 5,
    text: "Chegou dois dias antes do prazo e muito bem embalada. A luz é forte sem ofuscar.",
  },
  {
    id: "r2",
    author: "Paulo Henrique Antunes",
    date: "9 de março",
    score: 4,
    text: "Produto ótimo. Tirei uma estrela porque o cabo poderia ser mais comprido.",
  },
  {
    id: "r3",
    author: "Livraria do Bairro",
    date: "27 de fevereiro",
    score: 2,
    text: "A cúpula veio trincada. A troca foi rápida, mas perdi uma semana.",
  },
];

export default function CustomerReviews() {
  return (
    <Card
      title="O que os clientes dizem"
      subtitle="3 de 320 avaliações"
      className="w-full max-w-lg"
    >
      <ul className="flex flex-col gap-5">
        {reviews.map((review) => (
          <li key={review.id} className="flex items-start gap-3">
            {/* O nome está escrito ao lado: o avatar é decorativo. */}
            <Avatar name={review.author} size="sm" alt="" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-ui font-semibold">{review.author}</span>
                <span className="text-meta text-muted-foreground">{review.date}</span>
              </div>
              <Rating readonly size="sm" value={review.score} />
              <p className="text-body text-pretty text-muted-foreground">{review.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
