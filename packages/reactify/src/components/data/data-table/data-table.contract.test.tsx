import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import type { ColumnConfig } from "./columns";
import { DataTable, dataTableParts, dataTableStates } from "./data-table";

interface Order {
  id: string;
  customer: string;
  status: "open" | "late";
  total: number;
}

const orders: Order[] = [
  { id: "o1", customer: "Padaria Central", status: "open", total: 120 },
  { id: "o2", customer: "Livraria do Bairro", status: "late", total: 80 },
];

const columns: ColumnConfig<Order>[] = [
  { id: "customer", header: "Cliente", priority: 1, hint: "Quem fez o pedido" },
  {
    id: "status",
    header: <strong>Situação</strong>,
    textValue: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      open: { label: "Em aberto", color: "warning" },
      late: { label: "Atrasado", color: "danger" },
    },
  },
  {
    id: "total",
    header: "Total",
    type: "number",
    priority: 2,
    footer: (items) => items.reduce((sum, order) => sum + order.total, 0),
  },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: () => [{ id: "edit", label: "Editar", onSelect: () => {} }],
  },
];

const query = { status: "success" as const, error: null, isFetching: true, refetch: () => {} };

describePieceContract({
  name: "DataTable",
  slot: "data-table",
  parts: dataTableParts,
  states: dataTableStates,
  // Chaves internas da linha: o foco itinerante e o clique (não são estado), e
  // os textos que o cartão desenha por pseudo-elemento (rótulo e "Ordenar por").
  internalAttrs: [
    "data-row-id",
    "data-row-click",
    "data-item-link",
    "data-row-actions",
    "data-label",
    "data-sort-label",
    // As pontas escondidas da rolagem (`useScrollRegion`): a tabela larga e a barra de ordem.
    "data-scroll-start",
    "data-scroll-end",
  ],
  // As subpeças do kit dentro da tabela: a guarda delas as cobre.
  subpieceSlots: [
    "button",
    "card",
    "action-menu",
    "action-bar",
    "chip",
    "truncated-text",
    "pagination",
    "progress",
    "table-filters",
    "query-state",
    "skeleton",
    "select",
    "checkbox",
  ],
  render: (probe) => (
    <DataTable
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da tabela é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      items={orders}
      columns={columns}
      query={query}
      search
      columnVisibility
      stickyHeader
      renderExpanded={(order) => order.customer}
      selection={{ defaultSelected: ["o1"], bulkActions: () => [] }}
      defaultState={{ pageSize: 10 }}
      pageSizeOptions={[1, 10]}
    />
  ),
  extra: [
    // Carregando (o esqueleto) e vazio.
    () => <DataTable items={[] as Order[]} columns={columns} loading />,
    () => <DataTable items={[] as Order[]} columns={columns} />,
    // Seleção única: o radio da linha.
    () => (
      <DataTable
        items={orders}
        columns={columns}
        selection={{ mode: "single", defaultSelected: ["o2"] }}
      />
    ),
  ],
});
