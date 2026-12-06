import { Button, Card, Chip, Stack, hideClass, useFormat } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, PrinterIcon } from "lucide-react";

const order = { id: "4821", customer: "Mercado Bom Preço", total: 1249.9, items: 14 };

export default function OrderActions() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full p-4">
      <Card
        headingLevel={2}
        title={`Pedido #${order.id}`}
        subtitle={`${order.customer} · ${order.items} itens`}
        actions={
          <Chip variant="tonal" color="warning" density="compact">
            Aguardando pagamento
          </Chip>
        }
      >
        <p className="m-0 mb-4 text-title font-semibold tabular-nums">
          {formatNumber("currency", order.total)}
        </p>
        {/* #region actions */}
        <Stack direction="horizontal" gap="sm">
          <Button color="primary" prependIcon={<FileTextIcon aria-hidden />}>
            Emitir nota
          </Button>
          {/* Só ícone no celular: o `aria-label` contém o rótulo visível. */}
          <Button
            size={{ mobile: "icon" }}
            aria-label="Imprimir pedido"
            prependIcon={<PrinterIcon aria-hidden />}
          >
            Imprimir
          </Button>
          {/* Some no celular; continua montado. */}
          <Button hide="mobile" prependIcon={<CopyIcon aria-hidden />}>
            Duplicar
          </Button>
        </Stack>
        {/* A linha inteira só no celular. */}
        <Button variant="tonal" block={{ mobile: true }} className="mt-3">
          Enviar cobrança
        </Button>
        {/* Num elemento nativo, a mesma condição pelo helper. */}
        <p className={`m-0 mt-3 text-meta text-muted-foreground ${hideClass("mobile")}`}>
          Atalho: Ctrl + P imprime o pedido.
        </p>
        {/* #endregion */}
      </Card>
    </div>
  );
}
