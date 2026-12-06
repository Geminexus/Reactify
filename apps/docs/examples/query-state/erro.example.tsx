import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

export default function ErrorAndRetry() {
  const [query, setQuery] = useState<DataStateInput<Invoice[]>>(() => failed());

  // A busca falha; "Tentar de novo" carrega e volta com as faturas.
  function failed(): DataStateInput<Invoice[]> {
    return {
      status: "error",
      // O kit lê do erro só o `status` e o `detail`; a `message` crua nunca aparece.
      error: { status: 503, detail: "O servidor de faturas não respondeu. Tente em instantes." },
      refetch: () => {
        setQuery({ status: "pending" });
        setTimeout(() => setQuery({ status: "success", data: invoices }), 1200);
      },
    };
  }

  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
