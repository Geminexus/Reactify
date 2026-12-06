import { Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { RefreshCwIcon, WifiOffIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const loaded: DataStateInput<Invoice[]> = { status: "success", data: invoices };

export default function RefreshWithData() {
  const [query, setQuery] = useState(loaded);
  const refetch = (fail: boolean) => {
    setQuery({ ...loaded, isFetching: true });
    setTimeout(
      () =>
        setQuery(
          fail
            ? {
                status: "error",
                data: invoices,
                error: { status: 503, detail: "A conexão caiu no meio da busca." },
                refetch: () => refetch(false),
              }
            : loaded,
        ),
      1200,
    );
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button prependIcon={<RefreshCwIcon aria-hidden />} onClick={() => refetch(false)}>
          Atualizar
        </Button>
        <Button prependIcon={<WifiOffIcon aria-hidden />} onClick={() => refetch(true)}>
          Atualizar com falha
        </Button>
      </div>
      <Card title="Faturas em aberto">
        <QueryState query={query}>{(data) => <InvoiceList invoices={data} />}</QueryState>
      </Card>
    </div>
  );
}
