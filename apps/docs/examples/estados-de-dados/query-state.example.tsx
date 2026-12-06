import {
  Card,
  ChipGroup,
  List,
  QueryState,
  toast,
  useFormat,
  type DataStateInput,
} from "@geminexus/reactify";
import { InboxIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { orders, type Order } from "./pedidos";

const scenarios = [
  { value: "success", label: "Com pedidos" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "forbidden", label: "Sem acesso" },
];

// O que uma busca devolveria em cada cenário. O kit lê do erro só o
// `status` (403 é "sem acesso") e o `detail`; a `message` crua nunca aparece.
function queryOf(scenario: string, refetch: () => void): DataStateInput<Order[]> {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "empty":
      return { status: "success", data: [] };
    case "error":
      return {
        status: "error",
        error: { status: 503, detail: "O servidor de pedidos não respondeu." },
        refetch,
      };
    case "forbidden":
      return { status: "error", error: { status: 403 } };
    default:
      return { status: "success", data: orders };
  }
}

export default function OrdersQuery() {
  const { formatDate, formatNumber } = useFormat();
  const [scenario, setScenario] = useState(["success"]);
  // "Tentar de novo" busca outra vez: carrega e volta com os pedidos.
  const refetch = () => {
    setScenario(["pending"]);
    setTimeout(() => setScenario(["success"]), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <ChipGroup
        label="Estado da busca"
        items={scenarios}
        value={scenario}
        onValueChange={setScenario}
        mandatory
      />
      <Card title="Pedidos de hoje" className="w-full">
        <QueryState
          query={queryOf(scenario[0], refetch)}
          skeleton={{ preset: "list", rows: 3 }}
          empty={{
            icon: <InboxIcon aria-hidden />,
            title: "Nenhum pedido hoje",
            description: "Os pedidos da loja aparecem aqui assim que entram.",
            action: {
              label: "Novo pedido",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo o formulário de pedido"),
            },
          }}
        >
          {(data) => (
            <List
              label="Pedidos de hoje"
              divider="line"
              items={data}
              render={(order) => ({
                id: order.id,
                title: order.customer,
                description: `#${order.id} · ${order.city} · ${formatDate(order.createdAt, "time")}`,
                details: (
                  <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
                ),
              })}
            />
          )}
        </QueryState>
      </Card>
    </div>
  );
}
