import type { RefObject } from "react";

import { Card } from "../content/card/card";
import { describePieceContract } from "../../test/piece-contract";
import { TableFilters, tableFiltersParts, tableFiltersStates } from "./table-filters";
import type { FilterFieldConfig } from "./table-filters";

const fields: FilterFieldConfig[] = [
  { type: "text", name: "q", label: "Buscar pedido", inline: true },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "open", label: "Em aberto" },
      { value: "late", label: "Atrasado" },
    ],
  },
  { type: "date", name: "since", label: "Desde" },
];

const applied = { status: "late" };

describePieceContract({
  name: "TableFilters",
  slot: "table-filters",
  parts: tableFiltersParts,
  states: tableFiltersStates,
  // As subpeças do kit (cartão, pílula, botões, campos): a guarda delas as cobre.
  subpieceSlots: ["card", "chip", "button", "dialog"],
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid", "data-base-ui-tooltip-trigger"],
  render: (probe) => (
    <TableFilters
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      fields={fields}
      defaultValues={applied}
    />
  ),
  extra: [
    // O modo painel: a barra com o campo `inline` e o botão com o contador.
    () => <TableFilters fields={fields} defaultValues={applied} collapse="always" />,
    // Dentro de um `Card`: a faixa, sem cartão próprio.
    () => (
      <Card>
        <TableFilters fields={fields} defaultValues={applied} collapse={false} />
      </Card>
    ),
  ],
});
