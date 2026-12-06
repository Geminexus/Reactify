import { Card, ChipGroup, QueryState, toast, type DataStateInput } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const scenarios = [
  { value: "success", label: "Com faturas" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "forbidden", label: "Sem acesso" },
];

// O que a busca devolveria em cada cenário.
function queryOf(scenario: string, refetch: () => void): DataStateInput<Invoice[]> {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "empty":
      return { status: "success", data: [] };
    case "error":
      return {
        status: "error",
        error: { status: 503, detail: "O servidor de faturas não respondeu." },
        refetch,
      };
    case "forbidden":
      return { status: "error", error: { status: 403 } };
    default:
      return { status: "success", data: invoices };
  }
}

export default function CustomerInvoices() {
  const [scenario, setScenario] = useState(["success"]);
  const refetch = () => {
    setScenario(["pending"]);
    setTimeout(() => setScenario(["success"]), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <ChipGroup
        label="Resposta da busca"
        items={scenarios}
        value={scenario}
        onValueChange={setScenario}
        mandatory
      />
      <Card title="Faturas em aberto" subtitle="Mercado Bom Preço" className="w-full">
        <QueryState
          query={queryOf(scenario[0], refetch)}
          skeleton={{ preset: "list", rows: 3 }}
          empty={{
            icon: <FileTextIcon aria-hidden />,
            title: "Nenhuma fatura em aberto",
            description: "As faturas do cliente aparecem aqui até o pagamento.",
            action: {
              label: "Emitir fatura",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo a emissão de fatura"),
            },
          }}
        >
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </Card>
    </div>
  );
}
