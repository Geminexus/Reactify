# Customização em camadas

Seis camadas, do app inteiro à peça própria, cada uma mudando a mesma tela de pedidos. Nenhuma pede fork.

A mesma tela de pedidos, ajustada camada por camada, da mais ampla à mais local. A camada mais ampla que resolve é a certa: a cor do app vai no tema, não numa classe em cada botão.

| Camada                        | Onde                                              | Alcance                  |
| ----------------------------- | ------------------------------------------------- | ------------------------ |
| 1. Tokens e tema              | `--brand` e os tokens no CSS, `ThemeScope`        | o app ou um trecho       |
| 2. Padrões                    | `defaults` do `KitProvider`, `KitDefaults`        | o app ou um trecho       |
| 3. Props                      | `variant`, `color`, `density`, `rounded`, `hide`… | um uso                   |
| 4. `className` e `classNames` | a raiz e cada parte de dentro                     | um uso ou os padrões     |
| 5. `slots`                    | o conteúdo de uma parte                           | um uso ou os padrões     |
| 6. Primitivos                 | `@geminexus/reactify/primitives`                  | a peça que o kit não tem |

Qual camada usar

Percorra de cima para baixo e pare no primeiro "sim".

1. **Muda a cor, o raio ou a sombra do app ou de uma área?** Tokens e tema.
2. **Muda o mesmo em muitos usos?** Padrões: `defaults` no `KitProvider` para o app, `KitDefaults` para um trecho.
3. **Muda um uso só?** A prop na instância.
4. **Muda o estilo de uma parte de dentro (o título do Card, o rótulo do Chip)?** `classNames`, com a chave da parte; a posição e a largura, `className`.
5. **Muda o conteúdo de uma parte (o resumo da paginação, o título da confirmação)?** `slots`.
6. **A peça não existe ou não serve?** Monte com os primitivos.

Os ícones que o kit desenha (fechar, ✓, setas) trocam por papel no `icons` do `KitProvider`; textos, idioma e moeda vão em `messages`, `locale` e `currency`. Não use `className` com cor ou tamanho solto (`bg-blue-600`, `text-[13px]`) para o que um token ou uma prop resolve, nem copie o componente para mudar um padrão.

## 1. Tokens e tema

Uma variável muda a marca: o kit deriva dela a primária, o contorno e o foco nos dois temas. No app, `--brand` vai no `:root` do CSS; para um trecho, no `ThemeScope`. Os papéis de cor e o contraste de cada par estão em [Cor](https://geminexus.github.io/Reactify/estilos/cor.md).

### Cor da marca

```tsx title="tema.tsx"
import { ButtonToggle, ThemeScope, useTheme } from "@geminexus/reactify";
import { useState, type CSSProperties } from "react";

import { OrdersScreen } from "./tela";

// Uma variável só: o kit deriva da `--brand` a primária, o contorno e o foco
// nos dois temas. No app ela vai no `:root` do CSS; aqui, num `ThemeScope`.
const brands = [
  { value: "#087cf0", label: "Azul do kit" },
  { value: "#0f7a5c", label: "Verde" },
  { value: "#9d2a5b", label: "Vinho" },
];

function BrandTokens() {
  const { resolvedTheme } = useTheme();
  const [brand, setBrand] = useState([brands[0].value]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Cor da marca"
        items={brands.map((item) => ({
          value: item.value,
          label: item.label,
          icon: (
            <span
              aria-hidden
              className="block size-4 rounded-full"
              style={{ background: item.value }}
            />
          ),
        }))}
        value={brand}
        onValueChange={setBrand}
        mandatory
      />
      <ThemeScope
        theme={resolvedTheme}
        className="bg-transparent"
        style={{ "--brand": brand[0] } as CSSProperties}
      >
        <OrdersScreen />
      </ThemeScope>
    </div>
  );
}
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

## 2. Padrões

Os padrões trocam o que a peça usa quando o uso não diz, sem tocar em cada uso. A tela é a mesma: troque os padrões no exemplo e veja a densidade, os botões, os filtros e o cabeçalho do cartão mudarem.

### Padrões do app

```tsx title="padroes.tsx"
import { ButtonToggle, KitDefaults } from "@geminexus/reactify";
import { useState } from "react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

const choices = [
  { value: "kit", label: "Padrões do kit" },
  { value: "app", label: "Padrões do app" },
];

const kitOnly: KitDefaults = {};

function AppDefaults() {
  const [choice, setChoice] = useState(["app"]);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Padrões em vigor"
        items={choices}
        value={choice}
        onValueChange={setChoice}
        mandatory
      />
      {/* A tela é a mesma: só os padrões em volta mudam. */}
      <KitDefaults value={choice[0] === "app" ? appDefaults : kitOnly}>
        <OrdersScreen />
      </KitDefaults>
    </div>
  );
}
```

```ts title="padroes.ts"
import type { KitDefaults } from "@geminexus/reactify";

// Os padrões do app, como um `kit-setup.ts` os escreveria: no app vão nos
// `defaults` do `KitProvider` da raiz; para um trecho, num `KitDefaults`.
// Constante de módulo: um objeto novo a cada render redesenha quem os lê.
export const appDefaults: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "tonal", rounded: "full" },
  ChipGroup: { filter: true },
  Card: { classNames: { header: "border-b border-border pb-3", subtitle: "tabular-nums" } },
};
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

`global` leva o vocabulário comum; a chave de cada peça leva as props dela, `className`, `classNames` e `slots`. Chave, parte ou valor desconhecido não compila. Um `KitDefaults` dentro de outro mescla chave a chave.

### Por breakpoint

Os padrões aceitam o mesmo formato das props: `T | { base, sm, md, lg, xl, mobile }`. O exemplo abre no celular: ali o cartão, os filtros e a lista ficam compactos; troque a largura na barra para ver a lista voltar ao respiro a partir de `lg`.

### Densidade por breakpoint

```tsx title="por-breakpoint.tsx"
import { KitDefaults } from "@geminexus/reactify";

import { OrdersScreen } from "./tela";

// O mesmo formato das props: valor simples, ou um por breakpoint. `mobile`
// vale abaixo do breakpoint de celular e, acima, volta ao padrão da peça.
const responsiveDefaults: KitDefaults = {
  Card: { density: { mobile: "compact" } },
  ChipGroup: { density: { mobile: "compact" } },
  List: { density: { base: "compact", lg: "comfortable" } },
};

function ResponsiveDefaults() {
  return (
    <KitDefaults value={responsiveDefaults}>
      <OrdersScreen />
    </KitDefaults>
  );
}
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

O valor escrito no uso vence o padrão inteiro; só `{ mobile: v }` compõe com o padrão em vigor (vale `v` no celular e, acima, o padrão).

## 3. Props

A prop escrita no uso vence o padrão; o que ela não diz continua vindo dele. Aqui os padrões pedem botões `tonal` em pílula, e "Novo pedido" diz `flat`, `primary` e `md`. No celular, "Imprimir etiquetas" some (`hide="mobile"`) e "Exportar" fica só ícone.

### A instância vence o padrão

```tsx title="props.tsx"
import { Button, KitDefaults } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon, PrinterIcon } from "lucide-react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

// Os padrões do app pedem botões `tonal` em pílula. A prop escrita no uso
// vence o padrão; o que ela não diz continua vindo dele.
function InstanceProps() {
  return (
    <KitDefaults value={appDefaults}>
      <OrdersScreen
        actions={
          <>
            {/* Some no celular; acima, aparece. */}
            <Button hide="mobile" prependIcon={<PrinterIcon aria-hidden />}>
              Imprimir etiquetas
            </Button>
            {/* Só ícone no celular: o `aria-label` contém o rótulo visível. */}
            <Button
              size={{ mobile: "icon" }}
              aria-label="Exportar pedidos"
              prependIcon={<DownloadIcon aria-hidden />}
            >
              Exportar
            </Button>
            <Button
              variant="flat"
              color="primary"
              rounded="md"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
    </KitDefaults>
  );
}
```

```ts title="padroes.ts"
import type { KitDefaults } from "@geminexus/reactify";

// Os padrões do app, como um `kit-setup.ts` os escreveria: no app vão nos
// `defaults` do `KitProvider` da raiz; para um trecho, num `KitDefaults`.
// Constante de módulo: um objeto novo a cada render redesenha quem os lê.
export const appDefaults: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "tonal", rounded: "full" },
  ChipGroup: { filter: true },
  Card: { classNames: { header: "border-b border-border pb-3", subtitle: "tabular-nums" } },
};
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

`hide` vale em toda peça do kit: `hide` esconde sempre, `hide="md"` do `md` para cima, `hide="mobile"` só no celular, e um objeto (`{ base: true, lg: false }`) por breakpoint. É visual: o elemento segue montado. Num elemento seu, use o `hideClass` de `helpers`.

## 4. `className` e `classNames`

`className` vai na raiz; `classNames`, nas partes de dentro, uma chave por parte. As classes somam às do kit e, no conflito, a sua vence. Nas peças com estado, a parte aceita uma função do estado; e o estado sai também em `data-*` estáveis, para estilizar só por CSS. Clique num pedido e em "Exportar".

### Classes por parte e por estado

```tsx title="partes.tsx"
import { Button } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { OrdersScreen } from "./tela";

function ExportButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      prependIcon={<DownloadIcon aria-hidden />}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
      // Função do estado: os nomes são os dos `data-*` do Button (`buttonStates`).
      classNames={{ spinner: ({ loading: busy }) => (busy ? "text-primary" : undefined) }}
    >
      Exportar
    </Button>
  );
}

function PartClasses() {
  return (
    <OrdersScreen
      // As partes de dentro do cartão; a raiz seria o `className`.
      cardClassNames={{ header: "border-b border-border pb-3", title: "tracking-tight" }}
      // `data-selected` é contrato (`listStates`): estilize pela variante do Tailwind.
      listClassNames={{
        item: "data-selected:ring-2 data-selected:ring-primary",
        details: "font-medium text-foreground",
      }}
      actions={
        <>
          <ExportButton />
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        </>
      }
    />
  );
}
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

```tsx
classNames={{ spinner: ({ loading: busy }) => (busy ? "text-primary" : undefined) }}
```

Cada peça exporta as partes (`cardParts`, `listParts`) e os `data-*` (`buttonStates`, `listStates`); a aba Partes da página de API de cada uma os lista. Os `data-*` são contrato: não mudam de nome entre versões menores. Use tokens (`border-border`, `text-primary`), não valor solto.

## 5. `slots`

`slots` troca o conteúdo de uma parte; o elemento em volta, o papel e o foco ficam com o kit. Em função, o slot recebe as variáveis da parte e o `renderDefault`, que desenha o padrão. Aqui a lista pagina, e o resumo da paginação embrulha o padrão com quantos pedidos cabem por página.

### Resumo da paginação

```tsx title="slots.tsx"
import { OrdersScreen } from "./tela";

function PartSlots() {
  return (
    <OrdersScreen
      pagination={{
        pageSize: 3,
        // O slot troca o conteúdo do resumo; a região que anuncia e os botões
        // ficam com o kit. `renderDefault` desenha o "Página X de Y" do kit.
        slots: {
          summary: (_vars, renderDefault) => <>{renderDefault()} · 3 por página</>,
        },
      }}
    />
  );
}
```

```tsx title="tela.tsx"
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
};

// O tom de cada situação, no Chip e na placa da lista.
export const statusColors = {
  awaitingPayment: "warning",
  picking: "progress",
  shipped: "info",
  delivered: "success",
} as const;

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    items: 12,
    total: 1249.9,
    status: "awaitingPayment",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    items: 4,
    total: 386,
    status: "picking",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    items: 9,
    total: 2180.5,
    status: "shipped",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    items: 6,
    total: 714.2,
    status: "picking",
  },
  {
    id: "4817",
    customer: "Mercearia Boa Vista, filial do centro histórico",
    city: "Campinas",
    items: 21,
    total: 3932.1,
    status: "delivered",
  },
  {
    id: "4816",
    customer: "Papelaria Modelo",
    city: "Piracicaba",
    items: 3,
    total: 284.4,
    status: "delivered",
  },
];
```

`null` deixa a parte sem conteúdo e `undefined` conta como não passado. Muitas peças têm slots, por exemplo a confirmação, o `Markdown`, a `DataTable`, as `Tabs`, a `Page` e o `QueryState`; a aba Slots da página de API de cada uma lista os dela.

## 6. Primitivos

Quando a peça não existe, monte com os primitivos. Eles seguem o tema, os tokens e o `className`, mas não leem os padrões nem o vocabulário. Marque os itens separados.

### Conferência da separação

```tsx title="primitivos.tsx"
import { Card } from "@geminexus/reactify";
import {
  Checkbox,
  Label,
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@geminexus/reactify/primitives";
import { useState } from "react";

// O kit não tem a lista de conferência da separação: ela sai dos primitivos,
// que seguem o tema e os tokens, mas não leem os padrões nem o vocabulário.
const items = [
  { id: "farinha", name: "Farinha de trigo tipo 1, 25 kg", place: "Corredor 3 · prateleira B" },
  {
    id: "fermento",
    name: "Fermento biológico seco, caixa com 12",
    place: "Corredor 1 · câmara fria",
  },
  { id: "acucar", name: "Açúcar refinado, fardo com 10 kg", place: "Corredor 3 · prateleira D" },
  { id: "embalagem", name: "Saco kraft para pão, pacote com 500", place: "Corredor 6 · gaveta 2" },
];

function PickingChecklist() {
  const [picked, setPicked] = useState<string[]>(["farinha"]);
  const toggle = (id: string, checked: boolean) =>
    setPicked((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  return (
    <Card
      title="Separação do pedido #4820"
      subtitle="Padaria Trigo Fino · Sorocaba"
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <Progress value={(picked.length / items.length) * 100}>
          <ProgressLabel>Itens separados</ProgressLabel>
          <ProgressValue>{() => `${picked.length} de ${items.length}`}</ProgressValue>
        </Progress>
        <ul className="flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Label className="flex items-start gap-3 py-3">
                <Checkbox
                  checked={picked.includes(item.id)}
                  onCheckedChange={(checked) => toggle(item.id, checked)}
                  className="mt-0.5"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-body">{item.name}</span>
                  <span className="text-meta font-normal text-muted-foreground">{item.place}</span>
                </span>
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
```

## Precedência

- **Props, configuráveis e `slots` substituem:** vence a prop do uso, depois o `KitDefaults` mais interno, os de fora, os `defaults` do `KitProvider` e o padrão da peça. A chave da peça vence a `global` no mesmo nível.
- **`className` e `classNames` somam:** dos `defaults` do provider para os `KitDefaults` de fora para dentro e, por último, a instância; no conflito, vence a mais interna.
- **Tokens:** vale o escopo mais próximo (`ThemeScope`, `.light`, `.dark`).
