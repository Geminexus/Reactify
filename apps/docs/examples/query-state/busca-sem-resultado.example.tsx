import { Card, QueryState, SearchField, toast } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { invoices } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

export default function InvoiceSearch() {
  const [search, setSearch] = useState("Farmácia");
  const term = search.trim().toLowerCase();
  const found = invoices.filter((invoice) => invoice.customer.toLowerCase().includes(term));
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <SearchField
          label="Buscar faturas"
          labelPlacement="hidden"
          placeholder="Nome do cliente"
          value={search}
          onChange={(next) => setSearch(next ?? "")}
        />
        <QueryState
          query={{ status: "success", data: found }}
          // Com busca em vigor, o vazio é o de "nada encontrado", com a saída.
          filtered={term !== ""}
          onClearFilters={() => setSearch("")}
          emptyFiltered={{
            title: `Nenhuma fatura de “${search.trim()}”`,
            description: "Confira o nome ou limpe a busca para ver todas.",
          }}
          // Sem busca, a coleção está vazia mesmo: a ação cria a primeira.
          empty={{
            icon: <FileTextIcon aria-hidden />,
            title: "Nenhuma fatura em aberto",
            action: {
              label: "Emitir fatura",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo a emissão de fatura"),
            },
          }}
        >
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </div>
    </Card>
  );
}
