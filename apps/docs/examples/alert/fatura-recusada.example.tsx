import { Alert, Button, Card, useFormat } from "@geminexus/reactify";
import { CreditCardIcon } from "lucide-react";

import { invoice } from "./fatura";

export default function DeclinedInvoice() {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Card title={`Fatura #${invoice.id}`} subtitle={invoice.customer} className="w-full">
      <div className="flex flex-col gap-4">
        <Alert
          tone="danger"
          title="Pagamento recusado"
          actions={
            <Button
              size="sm"
              variant="outlined"
              color="currentColor"
              prependIcon={<CreditCardIcon aria-hidden />}
            >
              Trocar cartão
            </Button>
          }
        >
          O banco recusou o cartão final {invoice.card}. A fatura vence em{" "}
          {formatDate(invoice.dueDate, "date")}.
        </Alert>
        <Alert tone="info" variant="outlined" density="compact" closable>
          A segunda tentativa de cobrança acontece automaticamente em 2 dias.
        </Alert>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Valor</dt>
          <dd className="text-end font-semibold tabular-nums">
            {formatNumber("currency", invoice.total)}
          </dd>
          <dt className="text-muted-foreground">Vencimento</dt>
          <dd className="text-end tabular-nums">{formatDate(invoice.dueDate, "date")}</dd>
          <dt className="text-muted-foreground">Itens</dt>
          <dd className="text-end tabular-nums">{invoice.items}</dd>
        </dl>
      </div>
    </Card>
  );
}
