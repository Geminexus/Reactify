import { Alert, Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

export default function ErrorSlot() {
  const [loaded, setLoaded] = useState(false);
  const query: DataStateInput<Invoice[]> = loaded
    ? { status: "success", data: invoices }
    : {
        status: "error",
        error: { status: 504, detail: "A consulta ao banco passou de 30 segundos." },
        refetch: () => setLoaded(true),
      };
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={query}
        slots={{
          // O slot recebe o erro, o `detail` já lido e o `refetch`.
          error: ({ detail, refetch }) => (
            <Alert
              tone="danger"
              title="As faturas não carregaram"
              actions={
                refetch && (
                  <Button
                    size="sm"
                    variant="outlined"
                    color="currentColor"
                    onClick={() => refetch()}
                  >
                    Carregar de novo
                  </Button>
                )
              }
            >
              {detail}
            </Alert>
          ),
        }}
      >
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
