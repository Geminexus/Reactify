import { Card } from "@geminexus/reactify";

export default function ContentOnly() {
  return (
    // Sem título, subtítulo nem ações: o cartão é só a superfície em volta do conteúdo.
    <Card className="w-full max-w-96">
      <p className="m-0 text-ui text-foreground">
        O pedido #1093 sai do centro de distribuição amanhã, até as 10h.
      </p>
      <p className="m-0 text-meta text-muted-foreground">
        Avisamos o cliente por e-mail quando a entrega entrar em rota.
      </p>
    </Card>
  );
}
