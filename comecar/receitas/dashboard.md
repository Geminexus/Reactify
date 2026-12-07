# Dashboard

O painel de vendas com métricas, mais vendidos e canais numa grade Row e Col que muda por breakpoint.

O painel de vendas da loja: quatro métricas com a variação contra o período anterior, os produtos mais vendidos e a fatia de cada canal. Troque o período para ver os números mudarem.

### Painel de vendas

```tsx title="tela.tsx"
import {
  ButtonToggle,
  Card,
  Col,
  List,
  Metric,
  Page,
  Progress,
  Row,
  useFormat,
} from "@geminexus/reactify";
import { BanIcon, PackageIcon, ReceiptIcon, WalletIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { OtherPage, StoreShell, useFakeRouter } from "./loja";
import { periods, salesByPeriod, type Period } from "./vendas";

// Um cartão de métrica; `href` e `goodWhen` só onde valem.
interface SalesMetric {
  label: string;
  icon: ReactNode;
  value: number;
  format: "currency" | "integer" | "percent";
  delta: number;
  href?: string;
  goodWhen?: "up" | "down";
}

function SalesPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const { formatCount, formatNumber } = useFormat();
  const sales = salesByPeriod[period];
  const comparison = periods.find((item) => item.value === period)?.comparison;
  const metrics: SalesMetric[] = [
    {
      label: "Faturamento",
      icon: <WalletIcon aria-hidden />,
      value: sales.revenue.value,
      format: "currency",
      delta: sales.revenue.delta,
    },
    {
      label: "Pedidos",
      icon: <PackageIcon aria-hidden />,
      value: sales.orders.value,
      format: "integer",
      delta: sales.orders.delta,
      href: "/pedidos",
    },
    {
      label: "Ticket médio",
      icon: <ReceiptIcon aria-hidden />,
      value: sales.averageTicket.value,
      format: "currency",
      delta: sales.averageTicket.delta,
    },
    {
      label: "Cancelamentos",
      icon: <BanIcon aria-hidden />,
      value: sales.cancelRate.value,
      format: "percent",
      delta: sales.cancelRate.delta,
      // Cancelamento que cai é bom: a seta verde aponta para baixo.
      goodWhen: "down",
    },
  ];

  return (
    <Page title="Painel de vendas" description="As vendas da loja, comparadas ao período anterior.">
      <div className="flex flex-col gap-4">
        <ButtonToggle
          label="Período"
          mandatory
          value={[period]}
          onValueChange={([value]) => value && setPeriod(value as Period)}
          items={periods.map(({ value, label }) => ({ value, label }))}
        />
        {/* Um cartão por linha no celular, dois a partir de `sm` e quatro a partir de `xl`. */}
        <Row gap="md">
          {metrics.map((metric) => (
            <Col key={metric.label} cols={12} sm={6} xl={3}>
              <Card className="h-full">
                <Metric
                  label={metric.label}
                  prependIcon={metric.icon}
                  value={metric.value}
                  format={metric.format}
                  fractionDigits={metric.format === "percent" ? 1 : undefined}
                  href={metric.href}
                  delta={{
                    value: metric.delta,
                    format: "percent",
                    label: comparison,
                    goodWhen: metric.goodWhen ?? "up",
                  }}
                />
              </Card>
            </Col>
          ))}
          {/* Os dois cartões dividem a linha a partir de `xl`; abaixo, um embaixo do outro. */}
          <Col cols={12} xl={7}>
            <Card headingLevel={2} title="Mais vendidos" className="h-full">
              <List
                label="Produtos mais vendidos"
                divider="line"
                density="compact"
                items={sales.topProducts}
                render={(product) => ({
                  id: product.sku,
                  title: product.name,
                  description: `${formatCount(product.units)} un. vendidas`,
                  details: (
                    <span className="tabular-nums">
                      {formatNumber("currency", product.revenue)}
                    </span>
                  ),
                })}
              />
            </Card>
          </Col>
          <Col cols={12} xl={5}>
            <Card headingLevel={2} title="Faturamento por canal" className="h-full">
              <div className="flex flex-col gap-4">
                {sales.channels.map((channel) => (
                  <Progress
                    key={channel.name}
                    label={channel.name}
                    value={channel.share * 100}
                    showValue
                  />
                ))}
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </Page>
  );
}

function SalesDashboardRecipe() {
  const { path, linkRenderer } = useFakeRouter("/painel");
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/painel" ? <SalesPage /> : <OtherPage path={path} />}
    </StoreShell>
  );
}
```

```ts title="vendas.ts"
export type Period = "7d" | "30d" | "90d";

export const periods: { value: Period; label: string; comparison: string }[] = [
  { value: "7d", label: "7 dias", comparison: "vs. 7 dias anteriores" },
  { value: "30d", label: "30 dias", comparison: "vs. 30 dias anteriores" },
  { value: "90d", label: "90 dias", comparison: "vs. trimestre anterior" },
];

export interface Sales {
  revenue: { value: number; delta: number };
  orders: { value: number; delta: number };
  averageTicket: { value: number; delta: number };
  cancelRate: { value: number; delta: number };
  /** A fatia de cada canal no faturamento, de 0 a 1. */
  channels: { name: string; share: number }[];
  topProducts: { sku: string; name: string; units: number; revenue: number }[];
}

export const salesByPeriod: Record<Period, Sales> = {
  "7d": {
    revenue: { value: 48210.4, delta: 0.06 },
    orders: { value: 312, delta: 0.04 },
    averageTicket: { value: 154.52, delta: 0.02 },
    cancelRate: { value: 0.021, delta: -0.12 },
    channels: [
      { name: "Site", share: 0.58 },
      { name: "Aplicativo", share: 0.29 },
      { name: "Loja física", share: 0.13 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 214, revenue: 13888.6 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 96, revenue: 6854.4 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 188, revenue: 5170 },
      { sku: "XIC-090", name: "Xícara de porcelana 90 ml", units: 142, revenue: 2683.8 },
      { sku: "FIL-103", name: "Filtro de papel 103 com 30", units: 305, revenue: 2074 },
    ],
  },
  "30d": {
    revenue: { value: 182430, delta: 0.12 },
    orders: { value: 1248, delta: 0.08 },
    averageTicket: { value: 146.18, delta: 0.03 },
    cancelRate: { value: 0.034, delta: 0.09 },
    channels: [
      { name: "Site", share: 0.55 },
      { name: "Aplicativo", share: 0.31 },
      { name: "Loja física", share: 0.14 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 862, revenue: 55943.8 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 371, revenue: 26489.4 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 702, revenue: 19305 },
      { sku: "BIS-AMA", name: "Biscoito amanteigado 400 g", units: 1130, revenue: 14577 },
      { sku: "XIC-090", name: "Xícara de porcelana 90 ml", units: 498, revenue: 9412.2 },
    ],
  },
  "90d": {
    revenue: { value: 521760, delta: -0.04 },
    orders: { value: 3687, delta: -0.02 },
    averageTicket: { value: 141.51, delta: -0.02 },
    cancelRate: { value: 0.029, delta: -0.05 },
    channels: [
      { name: "Site", share: 0.52 },
      { name: "Aplicativo", share: 0.32 },
      { name: "Loja física", share: 0.16 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 2490, revenue: 161601 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 1104, revenue: 78825.6 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 2066, revenue: 56815 },
      { sku: "BIS-AMA", name: "Biscoito amanteigado 400 g", units: 3215, revenue: 41473.5 },
      { sku: "FIL-103", name: "Filtro de papel 103 com 30", units: 4410, revenue: 29988 },
    ],
  },
};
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

**Onde a tela muda.** No celular, uma métrica por linha; a partir do breakpoint `sm` (640px), duas; a partir de `xl` (1280px), as quatro numa linha, e Mais vendidos e Faturamento por canal dividem a linha de baixo. Abaixo de `md` (768px), a lateral vira menu e a `BottomNav` aparece. O quadro fica na largura da coluna, abaixo de `xl`: o layout largo aparece em **Abrir em nova aba**, na barra do exemplo, numa janela a partir de 1280px.

## 1. A casca

A mesma casca das outras receitas (`loja.tsx`), e dentro dela a grade. A `Row` reparte a linha em 12 colunas e cada `Col` diz quantas ocupa por breakpoint. Tudo por props, resolvido por CSS: nenhuma classe de breakpoint na tela.

```tsx
<Row gap="md">
  {metrics.map((metric) => (
    <Col key={metric.label} cols={12} sm={6} xl={3}>
      …
    </Col>
  ))}
  {/* Os dois cartões dividem a linha a partir de `xl`; abaixo, um embaixo do outro. */}
  <Col cols={12} xl={7}>
    …
  </Col>
  <Col cols={12} xl={5}>
    …
  </Col>
</Row>
```

## 2. Os dados

Os números de cada período ficam em `vendas.ts`. O `Metric` formata o valor no idioma e na moeda do provider e desenha a variação; em Cancelamentos, subir é ruim, e `goodWhen: "down"` pinta a alta de vermelho.

Os números dos últimos 30 dias:

```ts
revenue: { value: 182430, delta: 0.12 },
orders: { value: 1248, delta: 0.08 },
averageTicket: { value: 146.18, delta: 0.03 },
cancelRate: { value: 0.034, delta: 0.09 },
```

```tsx
<Metric
  label={metric.label}
  prependIcon={metric.icon}
  value={metric.value}
  format={metric.format}
  fractionDigits={metric.format === "percent" ? 1 : undefined}
  href={metric.href}
  delta={{
    value: metric.delta,
    format: "percent",
    label: comparison,
    goodWhen: metric.goodWhen ?? "up",
  }}
/>
```

## 3. As ações

O `ButtonToggle` troca o período, e a tela inteira lê o conjunto dele. A métrica de Pedidos tem `href`: o cartão vira link para a lista, pelo `linkRenderer` do provider.

```tsx
<ButtonToggle
  label="Período"
  mandatory
  value={[period]}
  onValueChange={([value]) => value && setPeriod(value as Period)}
  items={periods.map(({ value, label }) => ({ value, label }))}
/>
```
