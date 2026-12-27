import { Card, Chip, CopyButton, useFormat } from "@geminexus/reactify";

const invoice = {
  id: "F-2310",
  customer: "Empório Vida Plena",
  total: 1289.5,
  dueAt: new Date(2026, 11, 30),
  link: "https://pagar.example.com/f/2310",
};

export default function PaymentLink() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card
      title={`Fatura ${invoice.id}`}
      subtitle={invoice.customer}
      headerActions={
        <Chip variant="tonal" color="warning" density="compact">
          Aguardando pagamento
        </Chip>
      }
      actions={
        <CopyButton value={invoice.link} variant="flat" color="primary" size="md">
          Copiar link de pagamento
        </CopyButton>
      }
      className="w-full max-w-sm"
    >
      <p className="text-heading tabular-nums">{formatNumber("currency", invoice.total)}</p>
      <p className="text-meta text-muted-foreground">
        Vence em {formatDate(invoice.dueAt, "date")}. O link abre o pagamento por Pix ou cartão.
      </p>
    </Card>
  );
}
