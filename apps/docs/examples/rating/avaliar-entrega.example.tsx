import { Button, Card, Rating, TextareaField } from "@geminexus/reactify";
import { useState } from "react";

const captions = ["", "Muito ruim", "Ruim", "Regular", "Boa", "Excelente"];

export default function RateDelivery() {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState<string>();
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Card title="Obrigado pela avaliação" className="w-full max-w-md">
        <Rating readonly value={score} label="Sua nota para a entrega" />
        <p className="text-body text-muted-foreground">
          A nota do pedido #4827 foi registrada e ajuda a escolher as transportadoras.
        </p>
      </Card>
    );
  }

  return (
    <Card
      title="Como foi a entrega?"
      subtitle="Pedido #4827, entregue na sexta-feira pela Rota Sul"
      className="w-full max-w-md"
      actions={
        <Button
          variant="flat"
          color="primary"
          disabled={score === 0 ? "Escolha uma nota para enviar." : false}
          onClick={() => setSent(true)}
        >
          Enviar avaliação
        </Button>
      }
    >
      {/* #region nota */}
      <div className="flex flex-wrap items-center gap-3">
        <Rating label="Nota da entrega" size="lg" value={score} onValueChange={setScore} />
        <span className="text-ui text-muted-foreground">{captions[score]}</span>
      </div>
      {/* #endregion */}
      <TextareaField
        label="Comentário"
        hint="Opcional. O que deu certo e o que pode melhorar?"
        value={comment}
        onChange={setComment}
        rows={3}
      />
    </Card>
  );
}
