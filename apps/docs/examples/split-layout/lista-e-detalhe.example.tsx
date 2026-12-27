import { Card, Chip, DescriptionList, SplitLayout, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "PED-1042", customer: "Mercado Bom Preço", city: "Goiânia, GO", total: 1304.8, items: 6 },
  { id: "PED-1043", customer: "Padaria Estrela", city: "Anápolis, GO", total: 412.9, items: 3 },
  { id: "PED-1044", customer: "Farmácia Vida", city: "Goiânia, GO", total: 780.5, items: 9 },
  { id: "PED-1045", customer: "Hortifrúti Central", city: "Trindade, GO", total: 356.2, items: 4 },
];

export default function OrdersWithDetail() {
  const { formatNumber } = useFormat();
  const [selectedId, setSelectedId] = useState(orders[0].id);
  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  return (
    // `resizable`: a divisa entre a lista e o detalhe arrasta (e anda pelas
    // setas, com o foco nela). `storageKey` lembra a largura na próxima visita.
    <SplitLayout
      resizable
      storageKey="docs-pedidos-detalhe"
      stackBelow="md"
      defaultAsideSize={320}
      asideMinSize={240}
      asideMaxSize={480}
      asideLabel={`Detalhe do pedido ${selected.id}`}
      aside={
        <Card headingLevel={2} title={selected.id} subtitle={selected.customer}>
          <DescriptionList
            layout="stacked"
            items={[
              { label: "Cidade", value: selected.city },
              { label: "Itens", value: formatNumber("integer", selected.items) },
              { label: "Total", value: formatNumber("currency", selected.total) },
            ]}
          />
        </Card>
      }
    >
      <Card variant="plain" headingLevel={2} title="Pedidos de hoje">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {orders.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                aria-pressed={order.id === selectedId}
                onClick={() => setSelectedId(order.id)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-sm py-3 text-start focus-visible:focus-outline aria-pressed:font-semibold"
              >
                <span className="font-mono text-meta">{order.id}</span>
                <span className="min-w-0 flex-1 text-body">{order.customer}</span>
                {order.id === selectedId && (
                  <Chip variant="tonal" color="primary" density="compact">
                    Aberto ao lado
                  </Chip>
                )}
                <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </SplitLayout>
  );
}
