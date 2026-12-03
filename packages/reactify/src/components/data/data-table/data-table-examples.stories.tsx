import { useState } from "react";
import { fn } from "storybook/test";
import {
  CircleCheckIcon,
  HourglassIcon,
  MailIcon,
  OctagonXIcon,
  PackagePlusIcon,
  PhoneIcon,
  TruckIcon,
  UsersIcon,
  WarehouseIcon,
} from "lucide-react";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import type { FilterFieldConfig } from "../table-filters";
import preview from "../../../../../../apps/docs/.storybook/preview";

/*
 * Tabelas de ponta a ponta, em domínios diferentes da página principal: o
 * estoque (seleção, expansão, filtros e densidade compacta) e uma agenda de
 * contatos (curta, confortável, só com ações de linha).
 */

const success: DataTableProps<unknown>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

/** Tabela dona do próprio estado, como a tela faria com o estado na URL. */
function OwnedTable<R extends object>(
  props: Omit<
    Extract<DataTableProps<R>, { mode: "client" }>,
    "state" | "onStateChange" | "mode" | "total"
  >,
) {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  return (
    <div className="p-2">
      <DataTable<R> {...props} mode="client" state={state} onStateChange={setState} />
    </div>
  );
}

interface StockRow {
  id: string;
  sku: string;
  product: string;
  category: string;
  onHand: number;
  minimum: number;
  status: "ok" | "low" | "out" | "incoming";
  /** Saldo por depósito, para a linha expandida. */
  warehouses: { name: string; quantity: number }[];
}

const stockProducts = [
  ["CAF-006", "Cafeteira italiana 6 xícaras", "Cozinha"],
  ["LUM-112", "Luminária de mesa articulada", "Iluminação"],
  ["VAS-030", "Vaso de cerâmica 30 cm", "Jardim"],
  ["CAD-A5P", "Caderno pautado A5", "Escritório"],
  ["GAR-500", "Garrafa térmica 500 ml", "Cozinha"],
  ["REG-020", "Regador de metal 2 L", "Jardim"],
  ["ORG-004", "Organizador de mesa com 4 nichos", "Escritório"],
  ["PAN-005", "Jogo de panelas 5 peças", "Cozinha"],
  ["FIT-LED", "Fita de LED 5 m", "Iluminação"],
  ["CAN-350", "Caneca de cerâmica 350 ml", "Cozinha"],
  ["ABA-PEN", "Abajur pendente de palha", "Iluminação"],
  ["TES-POD", "Tesoura de poda", "Jardim"],
  ["GRA-026", "Grampeador de mesa 26/6", "Escritório"],
  ["TAB-MAD", "Tábua de corte de madeira", "Cozinha"],
  ["LAM-E27", "Lâmpada LED E27 9 W", "Iluminação"],
  ["SUB-ADU", "Substrato para plantas 5 kg", "Jardim"],
  ["PAS-SAN", "Pasta sanfonada 12 divisões", "Escritório"],
  ["ESC-INX", "Escorredor de louça de inox", "Cozinha"],
] as const;

// A situação sai dos números: zerado é esgotado, abaixo do mínimo é alerta;
// a garrafa tem reposição a caminho.
const stock: StockRow[] = stockProducts.map(([sku, product, category], index) => {
  const onHand = [148, 6, 73, 0, 12, 240, 9, 31, 55, 214, 18, 0, 64, 37, 410, 26, 88, 7][index];
  const minimum = [40, 20, 30, 50, 25, 60, 15, 10, 20, 80, 10, 15, 20, 30, 100, 40, 25, 12][index];
  const status: StockRow["status"] =
    onHand === 0 ? "out" : sku === "GAR-500" ? "incoming" : onHand < minimum ? "low" : "ok";
  return {
    id: `sku_${index + 1}`,
    sku,
    product,
    category,
    onHand,
    minimum,
    status,
    warehouses: [
      { name: "Depósito Norte", quantity: Math.round(onHand * 0.6) },
      { name: "Depósito Sul", quantity: onHand - Math.round(onHand * 0.6) },
    ],
  };
});

const stockColumns: ColumnConfig<StockRow>[] = [
  {
    id: "sku",
    header: "SKU",
    type: "custom",
    priority: 2,
    cell: (row) => <span className="font-mono text-meta whitespace-nowrap">{row.sku}</span>,
  },
  // Na tabela larga, o nome do produto ganha a coluna mais folgada.
  { id: "product", header: "Produto", type: "text", priority: 1, sortable: true, width: "16rem" },
  { id: "category", header: "Categoria", type: "text", priority: 3, sortable: true },
  {
    id: "onHand",
    header: "Em estoque",
    type: "number",
    format: "integer",
    priority: 2,
    sortable: true,
  },
  { id: "minimum", header: "Mínimo", type: "number", format: "integer", priority: 3 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      ok: { label: "Normal", color: "success", icon: <CircleCheckIcon /> },
      low: { label: "Abaixo do mínimo", color: "warning", icon: <HourglassIcon /> },
      out: { label: "Esgotado", color: "danger", icon: <OctagonXIcon /> },
      incoming: { label: "A caminho", color: "progress", icon: <TruckIcon /> },
    },
  },
];

const stockFilters: FilterFieldConfig[] = [
  { type: "text", name: "product", label: "Buscar produto", placeholder: "Nome ou parte dele" },
  {
    type: "select",
    name: "category",
    label: "Categoria",
    options: ["Cozinha", "Escritório", "Iluminação", "Jardim"].map((value) => ({
      value,
      label: value,
    })),
  },
];

const requestRestock = fn();

const meta = preview.meta({
  title: "Dados/DataTable/Exemplos",
  parameters: {
    layout: "fullscreen",
    docs: {
      subtitle: "Tabelas completas em domínios diferentes. As props estão em Dados/DataTable.",
      description: {
        component:
          "Abaixo de 672px de contêiner, cada linha vira cartão: a coluna de `priority` 1 é o título, as de 2 aparecem com rótulo e as de 3 somem.",
      },
    },
  },
});

export const Estoque = meta.story({
  name: "Estoque por depósito",
  render: () => (
    <OwnedTable<StockRow>
      rows={stock}
      columns={stockColumns}
      getRowId={(row) => row.id}
      query={success}
      density="compact"
      filters={stockFilters}
      empty={{ icon: <WarehouseIcon />, title: "Nenhum produto em estoque" }}
      emptyFiltered={{ title: "Nenhum produto com esses filtros" }}
      selection={{
        bulkActions: (ids, { clear }) => [
          {
            id: "restock",
            label: `Pedir reposição de ${ids.length}`,
            icon: <PackagePlusIcon />,
            onSelect: () => {
              requestRestock(ids);
              clear();
            },
          },
        ],
      }}
      renderExpanded={(row) => (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-meta">
          {row.warehouses.map((warehouse) => (
            <div key={warehouse.name} className="contents">
              <dt className="text-muted-foreground">{warehouse.name}</dt>
              <dd className="tabular-nums">{warehouse.quantity} un.</dd>
            </div>
          ))}
        </dl>
      )}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Dezoito produtos em páginas de 10, densidade compacta, filtros, seleção com ação em lote que limpa a seleção ao terminar e linha expansível com o saldo por depósito. A coluna Produto tem `width` de 16rem, para o nome não espremer na tabela larga. A situação é um mapa de `ChipAppearance` com cor e ícone de cada estado, incluindo um próprio (A caminho). Categoria e Mínimo têm `priority` 3: somem no cartão.",
      },
    },
  },
});

export const EstoqueCelular = meta.story({
  ...Estoque.input,
  name: "Estoque por depósito no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

interface ContactRow {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
}

const contacts: ContactRow[] = [
  {
    id: "ct_1",
    name: "Joana Ribeiro",
    company: "Mercado Bom Preço",
    email: "joana@bompreco.exemplo",
    phone: "(11) 98765-4321",
  },
  {
    id: "ct_2",
    name: "Marcos Vieira",
    company: "Papelaria Central",
    email: "marcos@central.exemplo",
    phone: "(21) 3333-4444",
  },
  {
    id: "ct_3",
    name: "Luíza Fontes",
    company: "Casa & Jardim Ltda.",
    email: "luiza@casaejardim.exemplo",
    phone: "(31) 99888-7766",
  },
  {
    id: "ct_4",
    name: "Rafael Moura",
    company: "Oficina Dois Irmãos",
    email: "rafael@doisirmaos.exemplo",
    phone: "(41) 3222-1100",
  },
];

const contactColumns: ColumnConfig<ContactRow>[] = [
  { id: "name", header: "Nome", type: "text", priority: 1 },
  { id: "company", header: "Empresa", type: "text", priority: 2 },
  { id: "email", header: "E-mail", type: "text", priority: 2 },
  { id: "phone", header: "Telefone", type: "text", priority: 3 },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: () => [
      { id: "email", label: "Enviar e-mail", icon: <MailIcon />, onSelect: fn() },
      { id: "call", label: "Ligar", icon: <PhoneIcon />, onSelect: fn() },
    ],
  },
];

export const Contatos = meta.story({
  name: "Agenda de contatos",
  render: () => (
    <OwnedTable<ContactRow>
      rows={contacts}
      columns={contactColumns}
      getRowId={(row) => row.id}
      query={success}
      density="comfortable"
      empty={{ icon: <UsersIcon />, title: "Nenhum contato ainda" }}
      onRowClick={fn()}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Lista curta, sem ordenação nem filtros, em densidade confortável: só o clique na linha (abre o contato) e as ações por linha. O telefone tem `priority` 3 e some no cartão.",
      },
    },
  },
});
