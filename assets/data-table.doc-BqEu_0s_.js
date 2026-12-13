import{n as e,t}from"./data-table-B7p_QZtM.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{r as i,t as a}from"./colunas-CJivQPN6.js";import{On as o}from"./base-ui-BfAuwm1M.js";var s=`import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CalendarIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

// #region colunas
const columns: ColumnConfig<Invoice>[] = [
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "dueDate",
    // Cabeçalho em nó: o \`textValue\` dá o nome do botão de ordenar e do seletor do cartão.
    header: (
      <>
        <CalendarIcon aria-hidden className="size-3.5" />
        Vencimento
      </>
    ),
    textValue: "Vencimento",
    hint: "Último dia para pagar sem juros.",
    type: "date",
    format: "date",
    priority: 2,
  },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      overdue: { label: "Vencida", color: "danger", icon: <CircleAlertIcon /> },
      open: { label: "Em aberto", color: "warning", icon: <ClockIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
    },
  },
  {
    id: "amount",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    // O "?" ao lado do cabeçalho, com a explicação num tooltip.
    hint: "Valor da fatura com impostos, sem juros de atraso.",
    // A coluna em negrito; a fatura vencida, no tom de erro.
    cellClassName: (invoice) =>
      invoice.status === "overdue" ? "font-semibold text-destructive" : "font-semibold",
  },
];
// #endregion

// Busca a fatura antes do clique (aqui, só guarda quais já foram pedidas).
const prefetched = new Set<string>();
function prefetchInvoice(id: string) {
  if (prefetched.has(id)) return;
  prefetched.add(id);
}

export default function HeaderAndCells() {
  return (
    <DataTable
      className="w-full"
      items={invoices}
      columns={columns}
      // Eventos e atributos por linha: o kit mantém a seleção, o foco e o clique.
      rowProps={(invoice) => ({
        "data-invoice": invoice.number,
        onPointerEnter: () => prefetchInvoice(invoice.id),
      })}
      onItemClick={(invoice) => toast(\`Fatura \${invoice.number}\`)}
      slotProps={{ statusChip: { variant: "tonal" } }}
    />
  );
}
`,c=`import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
  awaitingPayment: {
    label: statusLabels.awaitingPayment,
    color: "warning",
    icon: <HourglassIcon />,
  },
  picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
  shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
  delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
  cancelled: {
    label: statusLabels.cancelled,
    color: "var(--muted-foreground)",
    icon: <CircleMinusIcon />,
  },
} satisfies Record<OrderStatus, ChipAppearance>;

// \`priority: 1\` é o título do cartão abaixo de 768px (o \`cardBelow\` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
`,l=`export type StockStatus = "ok" | "low" | "out" | "incoming";

export interface StockItem {
  id: string;
  sku: string;
  product: string;
  onHand: number;
  minimum: number;
  status: StockStatus;
  /** Saldo por depósito, para a linha expandida. */
  warehouses: { name: string; quantity: number }[];
}

const products = [
  ["CAF-006", "Cafeteira italiana 6 xícaras", 148, 40],
  ["LUM-112", "Luminária de mesa articulada", 6, 20],
  ["VAS-030", "Vaso de cerâmica 30 cm", 73, 30],
  ["CAD-A5P", "Caderno pautado A5", 0, 50],
  ["GAR-500", "Garrafa térmica 500 ml", 12, 25],
  ["REG-020", "Regador de metal 2 L", 240, 60],
  ["ORG-004", "Organizador de mesa com 4 nichos", 9, 15],
  ["PAN-005", "Jogo de panelas 5 peças", 31, 10],
  ["FIT-LED", "Fita de LED 5 m", 55, 20],
  ["CAN-350", "Caneca de cerâmica 350 ml", 214, 80],
  ["TES-POD", "Tesoura de poda", 0, 15],
  ["GRA-026", "Grampeador de mesa 26/6", 64, 20],
] as const;

// A situação sai dos números: zerado é esgotado, abaixo do mínimo é alerta;
// a garrafa tem reposição a caminho.
export const stock: StockItem[] = products.map(([sku, product, onHand, minimum], index) => {
  const north = Math.round(onHand * 0.6);
  return {
    id: \`sku_\${index + 1}\`,
    sku,
    product,
    onHand,
    minimum,
    status: onHand === 0 ? "out" : sku === "GAR-500" ? "incoming" : onHand < minimum ? "low" : "ok",
    warehouses: [
      { name: "Depósito Norte", quantity: north },
      { name: "Depósito Sul", quantity: onHand - north },
    ],
  };
});
`,u=`import { DataTable, type ColumnConfig } from "@geminexus/reactify";
import { CircleCheckIcon, HourglassIcon, OctagonXIcon, TruckIcon } from "lucide-react";

import { stock, type StockItem } from "./estoque";

const columns: ColumnConfig<StockItem>[] = [
  {
    id: "sku",
    header: "SKU",
    priority: 2,
    cell: (item) => <span className="font-mono text-meta whitespace-nowrap">{item.sku}</span>,
  },
  { id: "product", header: "Produto", priority: 1 },
  { id: "onHand", header: "Em estoque", type: "number", priority: 2 },
  { id: "minimum", header: "Mínimo", type: "number" },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      out: { label: "Esgotado", color: "danger", icon: <OctagonXIcon /> },
      low: { label: "Abaixo do mínimo", color: "warning", icon: <HourglassIcon /> },
      incoming: { label: "A caminho", color: "progress", icon: <TruckIcon /> },
      ok: { label: "Normal", color: "success", icon: <CircleCheckIcon /> },
    },
  },
];

export default function StockByWarehouse() {
  return (
    <DataTable
      className="w-full"
      items={stock}
      columns={columns}
      density="compact"
      // #region expandir
      renderExpanded={(item) => (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-meta">
          {item.warehouses.map((warehouse) => (
            <div key={warehouse.name} className="contents">
              <dt className="text-muted-foreground">{warehouse.name}</dt>
              <dd className="tabular-nums">{warehouse.quantity} un.</dd>
            </div>
          ))}
        </dl>
      )}
      // #endregion
    />
  );
}
`,d=`export type InvoiceStatus = "overdue" | "open" | "paid";

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

// Faturas de dezembro de 2026; hoje é dia 6, e as vencidas antes disso
// ficam em atraso.
export const invoices: Invoice[] = [
  ["0410", "Mercado Bom Preço", "2026-12-02", 1284.9, "overdue"],
  ["0411", "Padaria Trigo Fino", "2026-12-04", 312, "paid"],
  ["0412", "Farmácia Vida Nova e Drogaria Popular do Centro", "2026-12-05", 2075.4, "overdue"],
  ["0413", "Café Serra Azul", "2026-12-08", 486.5, "open"],
  ["0414", "Empório Vila Rica", "2026-12-10", 1920, "open"],
  ["0415", "Papelaria Ponto Final", "2026-12-12", 158.75, "paid"],
  ["0416", "Restaurante Maré Alta", "2026-12-15", 3420, "open"],
  ["0417", "Hortifruti Boa Safra", "2026-12-18", 642.3, "open"],
].map(([number, customer, dueDate, amount, status]) => ({
  id: \`inv_\${number}\`,
  number: \`2026-\${number}\`,
  customer: customer as string,
  dueDate: dueDate as string,
  amount: amount as number,
  status: status as InvoiceStatus,
}));
`,f=`import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CircleAlertIcon, CircleCheckIcon, ClockIcon, DownloadIcon, SendIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

// #region colunas
const columns: ColumnConfig<Invoice>[] = [
  // O título do cartão.
  { id: "customer", header: "Cliente", priority: 1 },
  // Com rótulo, no corpo do cartão.
  { id: "dueDate", header: "Vencimento", type: "date", format: "date", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      overdue: { label: "Vencida", color: "danger", icon: <CircleAlertIcon /> },
      open: { label: "Em aberto", color: "warning", icon: <ClockIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
    },
  },
  {
    id: "amount",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    footer: (rows) => rows.reduce((sum, invoice) => sum + invoice.amount, 0),
  },
  // Só na tabela larga.
  { id: "number", header: "Fatura" },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: (invoice) => [
      {
        id: "cobrar",
        label: "Enviar cobrança",
        icon: <SendIcon aria-hidden />,
        disabled: invoice.status === "paid" ? "A fatura já está paga." : false,
        onSelect: () => toast.success(\`Cobrança enviada a \${invoice.customer}\`),
      },
      {
        id: "baixar",
        label: "Baixar PDF",
        icon: <DownloadIcon aria-hidden />,
        onSelect: () => toast(\`Fatura \${invoice.number} baixada\`),
      },
    ],
  },
];
// #endregion

export default function InvoicesOnMobile() {
  return <DataTable className="w-full" items={invoices} columns={columns} />;
}
`,p=`import { DataTable, KitProvider, Stack, type LinkRenderer } from "@geminexus/reactify";
import { useCallback, useState } from "react";

import { orderColumns } from "./colunas";
import { orders } from "./pedidos";

export default function ItemLink() {
  // No app, o \`linkRenderer\` é o \`<Link>\` do router; aqui, um estado
  // guarda o destino para mostrar aonde o clique iria.
  const [opened, setOpened] = useState<string>();
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="sm" className="w-full">
        <DataTable
          items={orders.slice(0, 8)}
          columns={orderColumns}
          // #region link
          itemHref={(order) => \`/pedidos/\${order.id}\`}
          // #endregion
          defaultState={{ pageSize: 10 }}
        />
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? \`Abriria \${opened}\` : "Clique numa linha ou no nome do cliente."}
        </p>
      </Stack>
    </KitProvider>
  );
}
`,m=`import { DataTable, type ColumnConfig, type TableState } from "@geminexus/reactify";
import { useEffect, useState } from "react";

import { orderStatuses } from "./colunas";
import type { Order } from "./pedidos";
import { fetchOrders } from "./servidor";

// No servidor, só ordena a coluna com \`sortable: true\`: a que o backend ordena.
const columns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "createdAt",
    header: "Feito em",
    type: "date",
    format: "date",
    priority: 2,
    sortable: true,
  },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  {
    id: "total",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    sortable: true,
  },
];

export default function ServerPagination() {
  // #region servidor
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  const [page, setPage] = useState<{ items: Order[]; total: number }>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    setLoading(true);
    fetchOrders(state).then((result) => {
      if (!current) return;
      setPage(result);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [state]);

  return (
    <DataTable
      className="w-full"
      mode="server"
      items={page?.items ?? []}
      total={page?.total ?? 0}
      state={state}
      onStateChange={setState}
      loading={loading}
      columns={columns}
      search={{ placeholder: "Nome do cliente" }}
      pageSizeOptions={[10, 25]}
    />
  );
  // #endregion
}
`,h=`export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: \`2026-11-\${String(day).padStart(2, "0")}T\${String(hour).padStart(2, "0")}:\${index % 2 ? "40" : "05"}:00\`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
`,g=`import { DataTable, toast, type DataTableFilterField } from "@geminexus/reactify";
import { BanIcon, PrinterIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import { orders as initialOrders, statusLabels, type Order, type OrderStatus } from "./pedidos";

const filterFields: DataTableFilterField<Order>[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "number",
    name: "minTotal",
    label: "Valor a partir de",
    // Sem coluna com esse \`id\`: o \`filter\` diz como a linha passa.
    filter: (order, value) => order.total >= Number(value),
  },
];

const shippable = (order: Order) => order.status === "picking";
const cancellable = (order: Order) =>
  order.status === "awaitingPayment" || order.status === "picking";
const count = (n: number) => (n === 1 ? "1 pedido" : \`\${n} pedidos\`);

export default function OrdersWithBulkActions() {
  const [orders, setOrders] = useState(initialOrders);
  const setStatus = (ids: readonly string[], status: OrderStatus, when: (o: Order) => boolean) =>
    setOrders((current) =>
      current.map((order) =>
        ids.includes(order.id) && when(order) ? { ...order, status } : order,
      ),
    );

  return (
    <DataTable
      className="w-full"
      items={orders}
      columns={orderColumns}
      search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
      filterFields={filterFields}
      emptyFiltered={{
        title: "Nenhum pedido com esses filtros",
        description: "Troque a situação ou o valor, ou limpe a busca.",
      }}
      // #region lote
      selection={{
        // Os ids marcados que passam nos filtros, de todas as páginas.
        bulkActions: (ids, { clear }) => {
          const selected = orders.filter((order) => ids.includes(order.id));
          const toShip = selected.filter(shippable).length;
          const toCancel = selected.filter(cancellable).length;
          return [
            {
              id: "enviar",
              label: "Marcar como enviados",
              icon: <TruckIcon aria-hidden />,
              disabled: toShip > 0 ? false : "Nenhum pedido marcado está em separação.",
              onSelect: () => {
                setStatus(ids, "shipped", shippable);
                toast.success(\`\${count(toShip)} a caminho do cliente\`);
                clear();
              },
            },
            {
              id: "etiquetas",
              label: "Imprimir etiquetas",
              icon: <PrinterIcon aria-hidden />,
              onSelect: () => toast(\`Etiquetas de \${count(ids.length)} na fila da impressora\`),
            },
            {
              id: "cancelar",
              label: "Cancelar",
              icon: <BanIcon aria-hidden />,
              destructive: true,
              disabled: toCancel > 0 ? false : "Os pedidos marcados já saíram para entrega.",
              confirm: {
                title: \`Cancelar \${count(toCancel)}?\`,
                description: "Os itens voltam ao estoque e cada cliente recebe um e-mail.",
              },
              onSelect: () => {
                setStatus(ids, "cancelled", cancellable);
                clear();
              },
            },
          ];
        },
      }}
      // #endregion
    />
  );
}
`,_=`import type { TableState } from "@geminexus/reactify";

import { orders, type Order } from "./pedidos";

/**
 * O backend de mentira: filtra pela busca, ordena e devolve só a página
 * pedida, com o total, depois de uma pausa de rede. No app, é o \`fetch\` da
 * API (ou o \`queryFn\` do TanStack Query).
 */
export function fetchOrders(state: TableState): Promise<{ items: Order[]; total: number }> {
  const search = (state.search ?? "").trim().toLowerCase();
  const found = orders.filter((order) => order.customer.toLowerCase().includes(search));
  const sorted = state.sort
    ? [...found].sort((a, b) => {
        const key = state.sort!.id as "total" | "createdAt";
        const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
        return state.sort!.desc ? -order : order;
      })
    : found;
  const start = (state.page - 1) * state.pageSize;
  return new Promise((resolve) =>
    setTimeout(
      () => resolve({ items: sorted.slice(start, start + state.pageSize), total: found.length }),
      700,
    ),
  );
}
`,v=`import { ButtonToggle, DataTable, Stack } from "@geminexus/reactify";
import { PackagePlusIcon, ShoppingBagIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import type { Order } from "./pedidos";

const states = [
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "loading", label: "Carregando" },
];

export default function EmptyAndError() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da tabela"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      {/* #region estados */}
      <DataTable
        items={[] as Order[]}
        columns={orderColumns}
        loading={state === "loading"}
        empty={{
          icon: <ShoppingBagIcon aria-hidden />,
          title: "Nenhum pedido ainda",
          description: "Os pedidos da loja aparecem aqui assim que o primeiro cliente comprar.",
          action: {
            label: "Criar pedido manual",
            icon: <PackagePlusIcon aria-hidden />,
            onSelect: () => setSelected(["loading"]),
          },
        }}
        query={
          state === "error"
            ? { status: "error", refetch: () => setSelected(["loading"]) }
            : undefined
        }
        errorMessage="Não deu para carregar os pedidos. Confira a conexão e tente de novo."
      />
      {/* #endregion */}
    </Stack>
  );
}
`,y=o(),b=a.filter(e=>[`customer`,`status`,`total`].includes(e.id));function x(e){return(0,y.jsx)(t,{...e,className:`w-full p-4`,items:i.slice(0,6),columns:a})}var S=r({name:`DataTable`,slug:`data-table`,category:`dados`,summary:`Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular.`,thumbnail:(0,y.jsx)(t,{className:`w-[43rem]`,items:i.slice(0,3),columns:b,classNames:{bottom:`static`},defaultState:{pageSize:10}}),thumbnailScale:.34,usage:{component:x,layout:`app`,codeProps:{items:`orders`,columns:`orderColumns`},controls:[{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`stickyHeader`,kind:`switch`},{prop:`columnVisibility`,kind:`switch`,initial:!0},{prop:`loading`,kind:`switch`}]},api:[`DataTable`],anatomy:{parts:e,labels:{summary:`Faixa do resumo e do menu Colunas`,bulkBar:`Faixa das ações em lote`,table:`A tabela`,headerCell:`Célula do cabeçalho`,row:`Linha de dados`,cell:`Célula`,card:`Linha no modo cartão`,expanded:`Painel da linha expandida`,totals:`Linha de total`,bottom:`Grupo preso à base (lote e rodapé)`,footer:`Rodapé com a paginação`,bulkCount:`Contagem dos marcados`,hint:`Ajuda da coluna (?)`,cardSort:`Cabeçalho, que no cartão vira a barra de ordem`,cardSelectAll:`Rótulo do marcar a página`},width:832,render:e=>(0,y.jsx)(t,{items:i.slice(0,2),columns:a,columnVisibility:!0,classNames:e})},guide:{props:[{title:`Colunas e cartão no celular`,text:"Cada coluna tem um `type` (`text`, `status`, `date`, `number`, `actions` ou `custom`), que dá o desenho e a regra de ordem e filtro. Abaixo do `cardBelow` (padrão `md`, 768px medidos na própria tabela; `false` nunca), cada linha vira cartão, e a classe só do cartão leva o prefixo `table-card:`: a coluna de `priority` 1 é o título, as de 2 aparecem com rótulo e as de 3 (o padrão) somem. O `footer` da coluna vira a linha de total, e no cartão, o cartão Totais.",example:n(`data-table-faturas-no-celular`,{"faturas-no-celular.tsx":f,"faturas.ts":d},{layout:`wide`,width:`mobile`})},{title:`Cabeçalho, células e linhas`,text:"O `header` aceita nó (ícone, selo) com `textValue`, que dá o nome acessível. `hint` põe um ? com a explicação num tooltip; `headerClassName` e `cellClassName` (função da linha) estilizam uma coluna. Para todas, `classNames.headerCell` e `classNames.cell`; para trocar o desenho de todo cabeçalho, `slots.headerCell`. `rowProps` leva eventos e atributos a cada linha, e `slotProps` alcança as subpeças (`pagination`, `statusChip`, `actionMenu`, `bulkBar`…).",example:n(`data-table-cabecalho-e-celulas`,{"cabecalho-e-celulas.tsx":s,"faturas.ts":d},`wide`)},{title:`Linha expandida`,text:"`renderExpanded` liga o botão de expandir em cada linha e abre o conteúdo logo abaixo dela, na largura da tabela (no cartão, no pé). Aqui, o saldo de cada produto por depósito, em densidade `compact`.",example:n(`data-table-estoque`,{"estoque.tsx":u,"estoque.ts":l},`wide`)},{title:`Link do item`,text:"`itemHref` faz do nome da linha um link pelo `linkRenderer` do `KitProvider`; o clique fora de controle e o Enter na linha seguem o mesmo destino, e Ctrl ou ⌘ abre em nova aba.",example:n(`data-table-link-do-item`,{"link-do-item.tsx":p,"colunas.tsx":c,"pedidos.ts":h},`wide`)},{title:`Vazio, erro e carregando`,text:'`empty` diz o que falta e a ação que resolve; `query` com `status: "error"` mostra o erro com Tentar de novo (pelo `refetch`); `loading` sem itens desenha o esqueleto com o cabeçalho real.',example:n(`data-table-vazio-e-erro`,{"vazio-e-erro.tsx":v,"colunas.tsx":c,"pedidos.ts":h},`wide`)}],events:[{title:`onStateChange no servidor`,text:'Com `mode="server"`, `items` é só a página e `total` dá o número de páginas. A tabela chama `onStateChange` com a página, o tamanho, a ordem e a busca novos, e o app pede ao backend. Só ordena a coluna com `sortable: true`.',example:n(`data-table-paginacao-no-servidor`,{"paginacao-no-servidor.tsx":m,"servidor.ts":_,"colunas.tsx":c,"pedidos.ts":h},`wide`)}],examples:[{title:`Pedidos com filtros e ações em lote`,text:`Busca, filtros e seleção juntos. Marque pedidos: a faixa de lote aparece presa embaixo, com as ações para os marcados que passam nos filtros, de todas as páginas. A ação sem pedido que sirva diz o motivo, e o cancelamento confirma antes.`,example:n(`data-table-pedidos-com-lote`,{"pedidos-com-lote.tsx":g,"colunas.tsx":c,"pedidos.ts":h},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Leva às linhas da página: elas são uma parada só. Com linhas expansíveis, o botão de expandir de cada linha também é uma parada.`},{keys:[`↑`,`↓`,`Home`,`End`],action:`Andam entre as linhas.`},{keys:[`Espaço`],action:`Marca ou desmarca a linha focada, com seleção.`},{keys:[`Enter`],action:"Abre a linha focada (`itemHref` ou `onItemClick`)."},{keys:[`→`],action:`Leva ao menu de ações da linha, que fica fora do Tab.`},{keys:[`←`,`Esc`],action:`Volta do menu de ações à linha (o Esc com o menu aberto só o fecha).`}],notes:["Cada linha tem `aria-selected`; a caixa e o radio da seleção ficam fora do Tab, e a linha é a parada.","O botão de expandir marca `aria-expanded`.",`O texto cortado numa célula abre inteiro num tooltip, no mouse e no foco.`,`A faixa de lote é a região Ações em lote, com a contagem dos marcados.`]},related:[`TableFilters`,`List`,`Metric`],whenToUse:`Use para registros que se comparam por coluna: pedidos, faturas, estoque.

- Para poucos itens com mídia e texto, sem colunas, use a **List**.
- Para um número só, de resumo, use a **Metric**.
- Para os filtros de outra lista, sem a tabela, use o **TableFilters**.`});export{S as default};