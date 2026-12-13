# Lista com filtros

Os pedidos numa DataTable com busca, filtros, total e ações em massa, dentro da casca do app.

A tela de pedidos de uma loja: busca, filtros por situação e canal, o total do que está filtrado e ações em lote. Marque alguns pedidos para ver a barra de lote.

### Pedidos com filtros e ações em massa

```tsx title="tela.tsx"
import {
  DataTable,
  Page,
  toast,
  type ActionConfig,
  type ColumnConfig,
  type DataTableFilterField,
} from "@geminexus/reactify";
import {
  BanIcon,
  CircleCheckIcon,
  CircleMinusIcon,
  DownloadIcon,
  HourglassIcon,
  PackageIcon,
  PrinterIcon,
  TruckIcon,
} from "lucide-react";
import { useState } from "react";

import { OtherPage, StoreShell, useFakeRouter } from "./loja";
import {
  channelLabels,
  initialOrders,
  statusLabels,
  type Order,
  type OrderStatus,
} from "./pedidos";

const columns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  // `priority: 1` é o título do cartão no celular; 3 some nele. A cidade
  // não tem coluna: entra só na busca.
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "channel",
    header: "Canal",
    priority: 3,
    accessor: (order) => channelLabels[order.channel],
  },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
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
    },
  },
  {
    id: "total",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    // O total do que passa nos filtros, de todas as páginas.
    footer: (orders) => orders.reduce((sum, order) => sum + order.total, 0),
  },
];

const filterFields: DataTableFilterField<Order>[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "select",
    name: "channel",
    label: "Canal",
    options: Object.entries(channelLabels).map(([value, label]) => ({ value, label })),
    // O filtro compara a chave; a coluna mostra o rótulo.
    filter: (order, value) => order.channel === value,
  },
];

const shippable = (order: Order) => order.status === "picking";
const cancellable = (order: Order) =>
  order.status === "awaitingPayment" || order.status === "picking";

function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const setStatus = (
    ids: readonly string[],
    status: OrderStatus,
    when: (order: Order) => boolean,
  ) =>
    setOrders((current) =>
      current.map((order) =>
        ids.includes(order.id) && when(order) ? { ...order, status } : order,
      ),
    );
  const count = (n: number) => (n === 1 ? "1 pedido" : `${n} pedidos`);

  const rowActions = (order: Order): ActionConfig[] => [
    {
      id: "enviar",
      label: "Marcar como enviado",
      icon: <TruckIcon aria-hidden />,
      disabled: shippable(order) ? false : "Só pedido em separação sai para entrega.",
      onSelect: () => {
        setStatus([order.id], "shipped", shippable);
        toast.success(`Pedido #${order.id} enviado`);
      },
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <BanIcon aria-hidden />,
      destructive: true,
      disabled: cancellable(order) ? false : "Pedido enviado ou entregue não se cancela.",
      confirm: {
        title: `Cancelar o pedido #${order.id}?`,
        description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
      },
      onSelect: () => setStatus([order.id], "cancelled", cancellable),
    },
  ];

  return (
    <Page
      title="Pedidos"
      description="Os pedidos de 13 a 30 de novembro, do mais novo ao mais antigo."
      primaryAction={{
        id: "exportar",
        label: "Exportar",
        icon: <DownloadIcon aria-hidden />,
        onSelect: () => toast.success("Planilha enviada para o seu e-mail"),
      }}
    >
      <DataTable
        items={orders}
        columns={[
          ...columns,
          { id: "acoes", header: "Ações", type: "actions", actions: rowActions },
        ]}
        search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
        filterFields={filterFields}
        defaultState={{ pageSize: 10 }}
        empty={{ title: "Nenhum pedido no período" }}
        emptyFiltered={{
          title: "Nenhum pedido com esses filtros",
          description: "Troque a situação ou o canal, ou limpe a busca.",
        }}
        selection={{
          // As ações em lote recebem os ids marcados que passam nos filtros.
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
                  toast.success(
                    `${count(toShip)} ${toShip === 1 ? "saiu" : "saíram"} para entrega`,
                  );
                  clear();
                },
              },
              {
                id: "etiquetas",
                label: "Imprimir etiquetas",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiquetas de ${count(ids.length)} na fila da impressora`),
              },
              {
                id: "cancelar",
                label: "Cancelar",
                icon: <BanIcon aria-hidden />,
                destructive: true,
                disabled: toCancel > 0 ? false : "Os pedidos marcados já foram enviados.",
                confirm: {
                  title: `Cancelar ${count(toCancel)}?`,
                  description: "Só os que ainda não saíram. Os itens voltam ao estoque.",
                },
                onSelect: () => {
                  setStatus(ids, "cancelled", cancellable);
                  clear();
                },
              },
            ];
          },
        }}
      />
    </Page>
  );
}

function OrdersRecipe() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/pedidos" ? <OrdersPage /> : <OtherPage path={path} />}
    </StoreShell>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";
export type Channel = "site" | "app" | "store";

export interface Order {
  id: string;
  customer: string;
  city: string;
  channel: Channel;
  createdAt: string;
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

export const channelLabels: Record<Channel, string> = {
  site: "Site",
  app: "Aplicativo",
  store: "Loja física",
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
const channels: Channel[] = ["site", "app", "site", "store", "app"];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const initialOrders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    channel: channels[index % channels.length],
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
```

```tsx title="loja.tsx"
// A casca da loja, cópia idêntica nas 5 receitas (cada exemplo só importa da
// própria pasta): mude todas juntas. Um teste do site compara as cópias.
import {
  AppBar,
  AppShell,
  BottomNav,
  Drawer,
  KitProvider,
  List,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  ChartColumnIcon,
  InboxIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBasketIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
// Clientes e Configurações ficam sem `mobile`: no celular, entram no "Mais"
// da barra de baixo, e os três de cima cabem com o rótulo inteiro.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "painel",
        label: "Painel",
        icon: <ChartColumnIcon aria-hidden />,
        href: "/painel",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      {
        id: "configuracoes",
        label: "Configurações",
        icon: <SettingsIcon aria-hidden />,
        href: "/configuracoes",
      },
    ],
  },
];

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
    Loja Aurora
  </span>
);

/**
 * No app, o caminho e o `<Link>` vêm do router (React Router, Next,
 * TanStack); aqui, um estado faz o papel dele.
 */
export function useFakeRouter(initialPath: string) {
  const [path, setPath] = useState(initialPath);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { path, navigate: setPath, linkRenderer };
}

/** A casca do app: provider, barra do topo, navegação lateral e a de baixo no celular. */
export function StoreShell({
  path,
  linkRenderer,
  children,
}: {
  path: string;
  linkRenderer: LinkRenderer;
  children: ReactNode;
}) {
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {children}
      </AppShell>
    </KitProvider>
  );
}

// As outras rotas do app, que esta receita não desenha.
const otherPages: Record<string, { title: string; empty: string; description: string }> = {
  "/painel": {
    title: "Painel",
    empty: "Painel sem vendas no período",
    description: "As vendas aparecem aqui assim que o primeiro pedido é pago.",
  },
  "/pedidos": {
    title: "Pedidos",
    empty: "Nenhum pedido esperando separação",
    description: "Os pedidos do período já foram separados e enviados.",
  },
  "/produtos": {
    title: "Produtos",
    empty: "Nenhum produto cadastrado",
    description: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
  "/clientes": {
    title: "Clientes",
    empty: "Nenhum cliente cadastrado",
    description: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/configuracoes": {
    title: "Configurações",
    empty: "Nada a configurar por aqui",
    description: "As preferências da loja ficam nesta página.",
  },
};

/** A página de uma rota que a receita não desenha: o título e o vazio dela. */
export function OtherPage({ path }: { path: string }) {
  const root = `/${path.split("/")[1] ?? ""}`;
  const page = otherPages[root] ?? otherPages["/painel"];
  return (
    <Page title={page.title}>
      <List
        label={page.title}
        items={[] as string[]}
        render={(name) => ({ id: name, title: name })}
        empty={{
          icon: <InboxIcon aria-hidden />,
          title: page.empty,
          description: page.description,
        }}
      />
    </Page>
  );
}
```

**Onde a tela muda.** Abaixo do breakpoint `md` (768px), a lateral vira menu e a `BottomNav` aparece. A tabela segue o espaço que tem: abaixo de 768px de contêiner (o `cardBelow` padrão), cada linha vira um cartão, com a coluna de `priority: 1` (cliente) como título, as de `2` (pedido, data, situação, valor) com rótulo e a de `3` (canal) fora. O quadro fica na largura da coluna, então mostra os cartões; a tabela larga, com todas as colunas, aparece em **Abrir em nova aba**, na barra do exemplo, numa janela a partir de `xl` (1280px).

## 1. A casca

O `StoreShell` (em `loja.tsx`) junta o `KitProvider`, o `AppShell`, a `Drawer` e a `BottomNav`, com a navegação numa config só. O item ativo sai do `currentPath`; no app, o caminho e o link vêm do router.

```tsx
<StoreShell path={path} linkRenderer={linkRenderer}>
  {path === "/pedidos" ? <OrdersPage /> : <OtherPage path={path} />}
</StoreShell>
```

## 2. Os dados

Cada coluna diz o tipo, e o tipo dá o desenho, a ordem e o filtro. O `footer` soma o que passa nos filtros, de todas as páginas; a busca procura nas chaves que você der.

```tsx
{
  id: "total",
  header: "Valor",
  type: "number",
  format: "currency",
  priority: 2,
  // O total do que passa nos filtros, de todas as páginas.
  footer: (orders) => orders.reduce((sum, order) => sum + order.total, 0),
},
```

As props da `DataTable`:

```tsx
items={orders}
columns={[
  ...columns,
  { id: "acoes", header: "Ações", type: "actions", actions: rowActions },
]}
search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
filterFields={filterFields}
defaultState={{ pageSize: 10 }}
```

## 3. As ações

A ação de uma linha vai na coluna `actions`; a de várias, em `selection.bulkActions`, que recebe os ids marcados. Ação que não se aplica fica desabilitada com o motivo, e a destrutiva pede confirmação antes de rodar.

```tsx
{
  id: "cancelar",
  label: "Cancelar",
  icon: <BanIcon aria-hidden />,
  destructive: true,
  disabled: toCancel > 0 ? false : "Os pedidos marcados já foram enviados.",
  confirm: {
    title: `Cancelar ${count(toCancel)}?`,
    description: "Só os que ainda não saíram. Os itens voltam ao estoque.",
  },
  onSelect: () => {
    setStatus(ids, "cancelled", cancellable);
    clear();
  },
},
```
