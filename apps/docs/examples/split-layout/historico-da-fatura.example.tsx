import { Card, SplitLayout, useFormat } from "@geminexus/reactify";

import { pedido } from "./pedido";

const eventos = [
  "Fatura criada a partir do pedido 4F2A9C",
  "Itens conferidos pelo depósito",
  "Desconto de 5% aplicado",
  "Enviada para aprovação",
  "Aprovada pelo financeiro",
  "Enviada ao cliente por e-mail",
  "Cliente abriu o e-mail",
  "Boleto gerado",
  "Cliente pediu a segunda via",
  "Segunda via enviada",
  "Lembrete de vencimento enviado",
  "Pagamento em processamento",
];

export default function HistoricoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // `fill` ocupa a altura do pai: aqui, a altura da tela do exemplo.
    <div className="h-full p-4">
      <SplitLayout
        fill
        stackBelow="md"
        asideWidth="96"
        mainLabel="Itens da fatura"
        asideLabel="Histórico da fatura"
        aside={
          <Card variant="plain" headingLevel={2} title="Histórico">
            <ol className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {eventos.map((evento, indice) => (
                <li key={evento} className="flex flex-col gap-0.5 py-3 text-body">
                  {evento}
                  <span className="text-meta text-muted-foreground tabular-nums">
                    {formatDate(`2026-03-${String(indice + 1).padStart(2, "0")}T10:00:00`, "date")}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        }
      >
        <Card variant="plain" headingLevel={2} title="Fatura FT-2026-0318">
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedido.itens.map((item) => (
              <li key={item.sku} className="flex items-baseline justify-between gap-4 py-3">
                <span className="min-w-0 text-body">{item.produto}</span>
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
