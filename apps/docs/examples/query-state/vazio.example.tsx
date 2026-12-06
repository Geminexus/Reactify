import { Card, QueryState, toast } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";

import type { Invoice } from "./faturas";

export default function EmptyInvoices() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={{ status: "success", data: [] as Invoice[] }}
        empty={{
          icon: <FileTextIcon aria-hidden />,
          title: "Nenhuma fatura em aberto",
          description: "As faturas emitidas aparecem aqui até o pagamento.",
          action: {
            label: "Emitir fatura",
            icon: <PlusIcon aria-hidden />,
            onSelect: () => toast("Abrindo a emissão de fatura"),
          },
        }}
      >
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
