# Primeira tela

A casca do app, a lista de pedidos e o formulário de novo pedido, um passo de cada vez.

Uma tela de pedidos em três passos. Cada exemplo parte do anterior e roda como no app: troque a largura na barra para ver o celular.

## A casca

O `AppShell` junta a barra do topo, a navegação e o conteúdo. A navegação é uma config só, que a `Drawer` e a `BottomNav` leem; abaixo do breakpoint do celular, a lateral vira menu e a barra de baixo aparece. O item ativo sai do `currentPath` do `KitProvider`.

### Casca com navegação

```tsx title="casca.tsx"
import { AppBar, AppShell, BottomNav, Drawer, KitProvider, Page } from "@geminexus/reactify";

import { brand, nav, useFakeRouter } from "./loja";
import { pages } from "./pedidos";

function Shell() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  const page = pages[path] ?? pages["/pedidos"];
  return (
    // O provider uma vez, na raiz: o item ativo da navegação sai do `currentPath`.
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        // No celular, a drawer vira menu e os itens `mobile: true` descem para baixo.
        mobileNav={<BottomNav />}
      >
        <Page title={page.title} description={page.description} />
      </AppShell>
    </KitProvider>
  );
}
```

```tsx title="loja.tsx"
import { type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { PackageIcon, ShoppingBasketIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
    ],
  },
];

export const brand = (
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
  return { path, linkRenderer };
}
```

```ts title="pedidos.ts"
import { z } from "zod";

export type OrderStatus = "awaitingPayment" | "picking" | "delivered";

export interface Order {
  id: string;
  customer: string;
  total: number;
  deliveryDate: string;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  delivered: "Entregue",
};

export const statusAccents = {
  awaitingPayment: "warning",
  picking: "progress",
  delivered: "success",
} as const;

export const initialOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    deliveryDate: "2026-12-12",
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    deliveryDate: "2026-12-11",
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    total: 714.2,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
];

export const customers = [
  "Mercado Bom Preço",
  "Padaria Trigo Fino",
  "Café Serra Azul",
  "Empório Vila Rica",
  "Hortifruti Boa Safra",
];

// O título e o resumo de cada rota do app.
export const pages: Record<
  string,
  { title: string; description: string; empty: string; emptyDescription: string }
> = {
  "/pedidos": {
    title: "Pedidos",
    description: "Os pedidos da semana, do mais novo ao mais antigo.",
    empty: "Nenhum pedido nesta semana",
    emptyDescription: "Os pedidos novos aparecem aqui assim que são criados.",
  },
  "/clientes": {
    title: "Clientes",
    description: "Quem compra da loja.",
    empty: "Nenhum cliente cadastrado",
    emptyDescription: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/produtos": {
    title: "Produtos",
    description: "O catálogo e o estoque.",
    empty: "Nenhum produto cadastrado",
    emptyDescription: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
};

export const orderSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  total: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  deliveryDate: z.iso.date({ error: "Escolha a data de entrega." }),
});

export type NewOrder = z.infer<typeof orderSchema>;
```

## A lista

A `List` recebe os `items` e diz, em `render`, o que cada linha mostra. Valor e data saem formatados pelo `useFormat`, no idioma e na moeda do provider. Sem itens, a mesma lista mostra o vazio: abra Clientes.

### Lista de pedidos

```tsx title="lista.tsx"
import {
  AppBar,
  AppShell,
  BottomNav,
  Chip,
  Drawer,
  KitProvider,
  List,
  Page,
  useFormat,
} from "@geminexus/reactify";
import { InboxIcon } from "lucide-react";

import { brand, nav, useFakeRouter } from "./loja";
import { initialOrders, pages, statusAccents, statusLabels, type Order } from "./pedidos";

function OrderList({ orders }: { orders: Order[] }) {
  // Número, moeda e data pelo `locale` e pela `currency` do provider.
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Pedidos"
      divider="line"
      items={orders}
      render={(order) => ({
        id: order.id,
        title: order.customer,
        description: `#${order.id} · entrega ${formatDate(order.deliveryDate, "date")}`,
        accent: statusAccents[order.status],
        status: (
          <Chip variant="tonal" color={statusAccents[order.status]} density="compact">
            {statusLabels[order.status]}
          </Chip>
        ),
        details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
      })}
    />
  );
}

function OrderListScreen() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  const page = pages[path] ?? pages["/pedidos"];
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        <Page title={page.title} description={page.description}>
          {path === "/pedidos" ? (
            <OrderList orders={initialOrders} />
          ) : (
            // A mesma lista sem itens: o vazio diz o que falta.
            <List
              label={page.title}
              items={[] as string[]}
              render={(name) => ({ id: name, title: name })}
              empty={{
                icon: <InboxIcon aria-hidden />,
                title: page.empty,
                description: page.emptyDescription,
              }}
            />
          )}
        </Page>
      </AppShell>
    </KitProvider>
  );
}
```

```tsx title="loja.tsx"
import { type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { PackageIcon, ShoppingBasketIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
    ],
  },
];

export const brand = (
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
  return { path, linkRenderer };
}
```

```ts title="pedidos.ts"
import { z } from "zod";

export type OrderStatus = "awaitingPayment" | "picking" | "delivered";

export interface Order {
  id: string;
  customer: string;
  total: number;
  deliveryDate: string;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  delivered: "Entregue",
};

export const statusAccents = {
  awaitingPayment: "warning",
  picking: "progress",
  delivered: "success",
} as const;

export const initialOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    deliveryDate: "2026-12-12",
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    deliveryDate: "2026-12-11",
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    total: 714.2,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
];

export const customers = [
  "Mercado Bom Preço",
  "Padaria Trigo Fino",
  "Café Serra Azul",
  "Empório Vila Rica",
  "Hortifruti Boa Safra",
];

// O título e o resumo de cada rota do app.
export const pages: Record<
  string,
  { title: string; description: string; empty: string; emptyDescription: string }
> = {
  "/pedidos": {
    title: "Pedidos",
    description: "Os pedidos da semana, do mais novo ao mais antigo.",
    empty: "Nenhum pedido nesta semana",
    emptyDescription: "Os pedidos novos aparecem aqui assim que são criados.",
  },
  "/clientes": {
    title: "Clientes",
    description: "Quem compra da loja.",
    empty: "Nenhum cliente cadastrado",
    emptyDescription: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/produtos": {
    title: "Produtos",
    description: "O catálogo e o estoque.",
    empty: "Nenhum produto cadastrado",
    emptyDescription: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
};

export const orderSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  total: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  deliveryDate: z.iso.date({ error: "Escolha a data de entrega." }),
});

export type NewOrder = z.infer<typeof orderSchema>;
```

## O formulário

A ação principal da `Page` abre um `FormDialog`. O schema valida e tipa o envio; quando o envio dá certo, o diálogo fecha e o pedido entra no topo da lista.

### Novo pedido

```tsx title="formulario.tsx"
import {
  AppBar,
  AppShell,
  BottomNav,
  Chip,
  Drawer,
  FormDialog,
  KitProvider,
  List,
  Page,
  toast,
  useFormat,
} from "@geminexus/reactify";
import { InboxIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { brand, nav, useFakeRouter } from "./loja";
import {
  customers,
  initialOrders,
  orderSchema,
  pages,
  statusAccents,
  statusLabels,
  type Order,
} from "./pedidos";

function OrderList({ orders }: { orders: Order[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Pedidos"
      divider="line"
      items={orders}
      render={(order) => ({
        id: order.id,
        title: order.customer,
        description: `#${order.id} · entrega ${formatDate(order.deliveryDate, "date")}`,
        accent: statusAccents[order.status],
        status: (
          <Chip variant="tonal" color={statusAccents[order.status]} density="compact">
            {statusLabels[order.status]}
          </Chip>
        ),
        details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
      })}
    />
  );
}

function OrdersPage({ orders, onCreate }: { orders: Order[]; onCreate: (order: Order) => void }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  return (
    <Page
      title={pages["/pedidos"].title}
      description={pages["/pedidos"].description}
      primaryAction={{
        id: "novo-pedido",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => setDialogOpen(true),
      }}
    >
      <OrderList orders={orders} />
      {/* O schema valida e tipa o envio; o diálogo fecha sozinho quando dá certo. */}
      <FormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Novo pedido"
        schema={orderSchema}
        fields={[
          { name: "customer", type: "select", label: "Cliente", options: customers },
          {
            name: "total",
            type: "currency",
            label: "Valor",
            colSpan: { base: 12, md: 6 },
          },
          {
            name: "deliveryDate",
            type: "date",
            label: "Entrega",
            valueFormat: "iso",
            colSpan: { base: 12, md: 6 },
          },
        ]}
        submitLabel="Criar pedido"
        onSubmit={async (newOrder) => {
          // No app, a chamada à API.
          await new Promise((resolve) => setTimeout(resolve, 600));
          const id = String(Number(orders[0]?.id ?? "4800") + 1);
          onCreate({ id, status: "awaitingPayment", ...newOrder });
          toast.success(`Pedido #${id} criado`);
        }}
      />
    </Page>
  );
}

function FirstScreen() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  const page = pages[path] ?? pages["/pedidos"];
  // Os pedidos ficam acima da tela: voltar a Pedidos mostra o que foi criado.
  const [orders, setOrders] = useState(initialOrders);
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {path === "/pedidos" ? (
          <OrdersPage
            orders={orders}
            onCreate={(order) => setOrders((current) => [order, ...current])}
          />
        ) : (
          <Page title={page.title} description={page.description}>
            <List
              label={page.title}
              items={[] as string[]}
              render={(name) => ({ id: name, title: name })}
              empty={{
                icon: <InboxIcon aria-hidden />,
                title: page.empty,
                description: page.emptyDescription,
              }}
            />
          </Page>
        )}
      </AppShell>
    </KitProvider>
  );
}
```

```tsx title="loja.tsx"
import { type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { PackageIcon, ShoppingBasketIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
    ],
  },
];

export const brand = (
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
  return { path, linkRenderer };
}
```

```ts title="pedidos.ts"
import { z } from "zod";

export type OrderStatus = "awaitingPayment" | "picking" | "delivered";

export interface Order {
  id: string;
  customer: string;
  total: number;
  deliveryDate: string;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  delivered: "Entregue",
};

export const statusAccents = {
  awaitingPayment: "warning",
  picking: "progress",
  delivered: "success",
} as const;

export const initialOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    deliveryDate: "2026-12-12",
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    deliveryDate: "2026-12-11",
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    total: 714.2,
    deliveryDate: "2026-12-10",
    status: "delivered",
  },
];

export const customers = [
  "Mercado Bom Preço",
  "Padaria Trigo Fino",
  "Café Serra Azul",
  "Empório Vila Rica",
  "Hortifruti Boa Safra",
];

// O título e o resumo de cada rota do app.
export const pages: Record<
  string,
  { title: string; description: string; empty: string; emptyDescription: string }
> = {
  "/pedidos": {
    title: "Pedidos",
    description: "Os pedidos da semana, do mais novo ao mais antigo.",
    empty: "Nenhum pedido nesta semana",
    emptyDescription: "Os pedidos novos aparecem aqui assim que são criados.",
  },
  "/clientes": {
    title: "Clientes",
    description: "Quem compra da loja.",
    empty: "Nenhum cliente cadastrado",
    emptyDescription: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/produtos": {
    title: "Produtos",
    description: "O catálogo e o estoque.",
    empty: "Nenhum produto cadastrado",
    emptyDescription: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
};

export const orderSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  total: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  deliveryDate: z.iso.date({ error: "Escolha a data de entrega." }),
});

export type NewOrder = z.infer<typeof orderSchema>;
```

Formulário por schema ou com os campos soltos? Veja [Schema ou convencional](https://geminexus.github.io/Reactify/comecar/schema-ou-convencional.md).
