import { Button, Page, useFormat } from "@geminexus/reactify";
import { PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

interface Fatura {
  numero: string;
  vencimento: string;
  valor: number;
}

const faturasEmAberto: Fatura[] = [
  { numero: "FT-2026-0318", vencimento: "2026-03-10", valor: 1284.9 },
  { numero: "FT-2026-0331", vencimento: "2026-03-24", valor: 642.35 },
];

const vencida = faturasEmAberto[0];

function Faturas({ faturas }: { faturas: Fatura[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex flex-wrap justify-between gap-x-4 py-3 text-body">
          <span className="font-mono">{fatura.numero}</span>
          <span className="text-muted-foreground tabular-nums">
            vence em {formatDate(fatura.vencimento, "date")}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber("currency", fatura.valor)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ClienteComAbas() {
  const [faturas, setFaturas] = useState(faturasEmAberto);
  const vencidaEmAberto = faturas.includes(vencida);
  return (
    <Page
      title="Mercado Bom Preço"
      icon={<StoreIcon aria-hidden />}
      description="Cliente desde 2019 · quatro lojas em Goiânia e Anápolis."
      primaryAction={{
        id: "novo-pedido",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => {},
      }}
      alerts={
        vencidaEmAberto
          ? [
              {
                id: "fatura-vencida",
                tone: "warning",
                title: `A fatura ${vencida.numero} venceu há 3 dias.`,
                children: "Novos pedidos ficam em análise até o pagamento.",
                // Paga, a fatura sai da lista em aberto e o aviso some junto.
                actions: (
                  <Button
                    onClick={() =>
                      setFaturas((atuais) => atuais.filter((item) => item !== vencida))
                    }
                  >
                    Registrar pagamento
                  </Button>
                ),
              },
            ]
          : []
      }
      tabs={{
        label: "Seções do cliente",
        defaultValue: "faturas",
        tabs: [
          {
            value: "dados",
            label: "Dados",
            content: (
              <p className="m-0 py-3 text-body">
                CNPJ 12.345.678/0001-90 · compras@bompreco.example.com · (62) 3200-1234
              </p>
            ),
          },
          {
            value: "pedidos",
            label: "Pedidos",
            count: 128,
            content: (
              <p className="m-0 py-3 text-body text-muted-foreground">
                O último pedido, 4F2A9C, saiu para entrega ontem.
              </p>
            ),
          },
          {
            value: "faturas",
            label: "Faturas",
            count: faturas.length,
            content: <Faturas faturas={faturas} />,
          },
        ],
      }}
    />
  );
}
