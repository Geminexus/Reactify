import { Button, Card, useFormat } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";

export default function InvoicesDue() {
  const { formatNumber } = useFormat();
  return (
    <Card
      className="w-full max-w-md"
      prependIcon={<ReceiptTextIcon aria-hidden />}
      title="Faturas a vencer"
      subtitle="Próximos 7 dias"
      headerActions={
        <Button variant="text" size="sm" href="/faturas?vence=7d">
          Ver todas
        </Button>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Faturas</dt>
        <dd className="tabular-nums">18</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="tabular-nums">{formatNumber("currency", 24_310.9)}</dd>
      </dl>
    </Card>
  );
}
