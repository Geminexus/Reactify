import { Card, QueryState, toast, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const sessionExpired: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 401 },
  refetch: () => toast("Buscando de novo"),
};
const serverDown: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 503 },
  refetch: () => toast("Buscando de novo"),
};

export default function ErrorByKind() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      {[sessionExpired, serverDown].map((query, index) => (
        <Card key={index} title="Faturas em aberto">
          <QueryState
            query={query}
            // Só o 401 muda: "Entrar" no lugar do padrão; os outros tipos ficam no do kit.
            error={({ kind }) =>
              kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined
            }
          >
            {(data) => <InvoiceList invoices={data} />}
          </QueryState>
        </Card>
      ))}
    </div>
  );
}
