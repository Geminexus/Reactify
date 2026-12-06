import { Button, Card, Stack } from "@geminexus/reactify";

function OrderSummary({ className }: { className?: string }) {
  return (
    <Card
      className={className}
      title="Pedido 2026-0457"
      subtitle="Mercado Central · 42 itens em 3 volumes"
      breakpointsOf="container"
    >
      {/* Lado a lado a partir de 640px de cartão (`sm`); abaixo, um embaixo do outro. */}
      <Stack direction={{ base: "vertical", sm: "horizontal" }} gap="md" justify="between">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-meta">
          <dt className="text-muted-foreground">Entrega</dt>
          <dd>Expressa, até 10 dez</dd>
          <dt className="text-muted-foreground">Total</dt>
          <dd className="tabular-nums">R$ 1.345,60</dd>
        </dl>
        <Stack direction="horizontal" gap="sm" wrap>
          <Button variant="outlined" color="neutral">
            Imprimir
          </Button>
          <Button variant="flat" color="primary">
            Faturar pedido
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

export default function CardAsContainer() {
  return (
    <div className="flex w-full flex-col gap-4">
      <OrderSummary className="w-full" />
      <OrderSummary className="w-full max-w-80" />
    </div>
  );
}
