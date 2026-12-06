import { TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { useState } from "react";

import { carriers, statusLabels } from "./entregas";

// #region campos
const fields: FilterFieldConfig[] = [
  // `inline`: fica à vista na barra, ao lado do botão Filtros.
  {
    type: "text",
    name: "q",
    label: "Buscar entrega",
    placeholder: "Código ou destinatário",
    inline: true,
  },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "autocomplete",
    name: "carriers",
    label: "Transportadoras",
    multiple: true,
    options: carriers.map((carrier) => ({ value: carrier, label: carrier })),
  },
  { type: "date", name: "since", label: "Despachada desde" },
];
// #endregion

export default function FiltersPanel() {
  const [applied, setApplied] = useState<Record<string, unknown>>({ status: "returned" });
  return (
    <div className="flex w-full flex-col gap-3">
      <TableFilters fields={fields} defaultValues={applied} onChange={setApplied} />
      <p role="status" className="m-0 text-meta text-muted-foreground">
        {Object.keys(applied).length === 1
          ? "1 filtro aplicado"
          : `${Object.keys(applied).length} filtros aplicados`}
      </p>
    </div>
  );
}
