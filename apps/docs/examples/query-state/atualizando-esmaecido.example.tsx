import { Card, ChipGroup, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useRef, useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const periods = [
  { value: "all", label: "Todas" },
  { value: "week", label: "Vencem esta semana" },
  { value: "later", label: "Depois" },
];

function invoicesOf(period: string): Invoice[] {
  if (period === "week") return invoices.filter((invoice) => invoice.dueDate <= "2026-12-12");
  if (period === "later") return invoices.filter((invoice) => invoice.dueDate > "2026-12-12");
  return invoices;
}

export default function FadeWhileRefreshing() {
  const [period, setPeriod] = useState(["all"]);
  const [query, setQuery] = useState<DataStateInput<Invoice[]>>({
    status: "success",
    data: invoices,
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const changePeriod = (next: string[]) => {
    setPeriod(next);
    // A lista de antes fica na tela, esmaecida, até a resposta do novo filtro.
    setQuery((current) => ({ ...current, isFetching: true, isPlaceholderData: true }));
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setQuery({ status: "success", data: invoicesOf(next[0]) }),
      900,
    );
  };
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Vencimento"
          items={periods}
          value={period}
          onValueChange={changePeriod}
          mandatory
        />
        <QueryState query={query} refreshing="fade">
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </div>
    </Card>
  );
}
