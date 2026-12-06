import { Button, Card, SplitLayout, useFormat } from "@geminexus/reactify";

import { pedido, subtotal } from "./pedido";

function Resumo() {
  const { formatNumber } = useFormat();
  return (
    <Card headingLevel={2} title="Resumo" density="compact">
      {/* Sem espaço entre as colunas: o fio do total corre inteiro; o `pe-4` separa. */}
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-2 text-body">
        <dt className="pe-4 text-muted-foreground">{pedido.itens.length} produtos</dt>
        <dd className="m-0 text-end tabular-nums">{formatNumber("currency", subtotal)}</dd>
        <dt className="pe-4 text-muted-foreground">Frete</dt>
        <dd className="m-0 text-end tabular-nums">{formatNumber("currency", pedido.frete)}</dd>
        <dt className="border-t border-border pe-4 pt-2 font-semibold">Total</dt>
        <dd className="m-0 border-t border-border pt-2 text-end font-semibold tabular-nums">
          {formatNumber("currency", subtotal + pedido.frete)}
        </dd>
      </dl>
      <Button variant="flat" color="primary" block className="mt-4">
        Aprovar pedido
      </Button>
    </Card>
  );
}

export default function PedidoComResumo() {
  const { formatNumber } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o `main` do `AppShell`).
    <div
      role="region"
      tabIndex={0}
      aria-label={`Pedido ${pedido.codigo}`}
      className="h-full overflow-y-auto p-4 focus-visible:focus-outline-inset"
    >
      <SplitLayout sticky="end" stackBelow="md" asideLabel="Resumo do pedido" aside={<Resumo />}>
        <Card variant="plain" headingLevel={2} title={`Itens do pedido ${pedido.codigo}`}>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedido.itens.map((item) => (
              <li key={item.sku} className="flex items-baseline justify-between gap-4 py-4">
                <span className="min-w-0 text-body">
                  {item.produto}
                  <span className="ms-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                    × {item.quantidade}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatNumber("currency", item.quantidade * item.preco)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </SplitLayout>
    </div>
  );
}
