import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{t as i}from"./doc-example-5E_SVwDw.js";var a=t(),o=`import {
  AppBar,
  AppShell,
  BottomNav,
  Card,
  Chip,
  Col,
  Drawer,
  KitProvider,
  Metric,
  Page,
  Row,
  useFormat,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  PlusIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState } from "react";

import { lateDeliveries, recentOrders, summary } from "./orders";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
// \`mobile: true\` marca os itens que cabem na barra de baixo do celular.
const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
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
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
];

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
    Loja Aurora
  </span>
);

/** A página de início: cabeçalho da \`Page\` e a grade de \`Row\` e \`Col\`. */
function HomePage() {
  const { formatNumber } = useFormat();
  return (
    // #region page
    <Page
      title="Início"
      width="contained"
      description={\`\${summary.month} · loja Centro\`}
      primaryAction={{
        id: "novo",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => {},
      }}
    >
      <Row gap="md">
        {/* Uma métrica por linha no celular, duas a partir de \`sm\`, quatro a partir de \`lg\`. */}
        <Col cols={12} sm={6} lg={3}>
          <Card className="h-full">
            <Metric label="Pedidos no mês" value={summary.orders} format="integer" />
          </Card>
        </Col>
        <Col cols={12} sm={6} lg={3}>
          <Card className="h-full">
            <Metric label="Faturamento" value={summary.revenue} format="currency" />
          </Card>
        </Col>
        <Col cols={12} sm={6} lg={3}>
          <Card className="h-full">
            <Metric label="Aguardando pagamento" value={summary.awaitingPayment} format="integer" />
          </Card>
        </Col>
        <Col cols={12} sm={6} lg={3}>
          <Card className="h-full">
            <Metric label="Entregas atrasadas" value={summary.lateDeliveries} format="integer" />
          </Card>
        </Col>
        {/* A lista ocupa 2/3 a partir de \`lg\`; no celular, as duas empilham. */}
        <Col cols={12} lg={8}>
          <Card headingLevel={2} title="Pedidos recentes" className="h-full">
            <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {recentOrders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                  <span className="flex min-w-0 flex-1 basis-40 flex-col">
                    <span className="break-words text-body">{order.customer}</span>
                    <span className="text-meta text-muted-foreground tabular-nums">
                      #{order.id}
                    </span>
                  </span>
                  <Chip variant="tonal" color={order.status.color} density="compact">
                    {order.status.label}
                  </Chip>
                  <span className="text-body tabular-nums">
                    {formatNumber("currency", order.total)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </Col>
        <Col cols={12} lg={4}>
          <Card headingLevel={2} title="Entregas atrasadas" className="h-full">
            <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {lateDeliveries.map((delivery) => (
                <li key={delivery.id} className="flex items-center gap-3 py-3 text-body">
                  <span className="min-w-0 flex-1 break-words">{delivery.customer}</span>
                  <Chip variant="tonal" color="warning" density="compact">
                    {delivery.delay}
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>
        </Col>
      </Row>
    </Page>
    // #endregion
  );
}

/** A tela de uma rota que o exemplo não desenha: só o cabeçalho. */
function OtherPage({ path }: { path: string }) {
  // "/clientes" vira "Clientes".
  const title = path.charAt(1).toUpperCase() + path.slice(2);
  return <Page title={title} description="Esta tela não faz parte do exemplo." />;
}

export default function AppLayout() {
  // No app, o caminho e o \`<Link>\` vêm do router; aqui, um estado faz o papel dele.
  const [path, setPath] = useState("/inicio");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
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
  return (
    // #region shell
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {path === "/inicio" ? <HomePage /> : <OtherPage path={path} />}
      </AppShell>
    </KitProvider>
    // #endregion
  );
}
`,s=`// Dezembro de 2026 na loja Centro: os números das métricas batem com a lista.
export const summary = {
  month: "Dezembro",
  orders: 128,
  revenue: 48_210.5,
  awaitingPayment: 3,
  lateDeliveries: 2,
};

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: { label: string; color: "warning" | "progress" | "success" };
}

export const recentOrders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    total: 1249.9,
    status: { label: "Aguardando pagamento", color: "warning" },
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    total: 386,
    status: { label: "Em separação", color: "progress" },
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    total: 2180.5,
    status: { label: "Entregue", color: "success" },
  },
];

export const lateDeliveries = [
  { id: "E-2052", customer: "Farmácia Vida", delay: "1 dia" },
  { id: "E-2058", customer: "Oficina Rocha", delay: "40 min" },
];
`,c=`import { Card, Chip, Col, Container, Row, useFormat } from "@geminexus/reactify";
import { PackageCheckIcon, TruckIcon } from "lucide-react";

import { recentOrders } from "./orders";

// O pedido em separação da lista do início, visto pelo cliente.
const order = recentOrders[1];

const steps = [
  { label: "Pedido recebido", when: "09/12, 14:02", done: true },
  { label: "Em separação", when: "10/12, 08:15", done: true },
  { label: "Saiu para entrega", when: "previsto para 11/12", done: false },
];

/** Uma página fora da casca: o portal em que o cliente acompanha o pedido. */
export default function CustomerPortal() {
  const { formatNumber } = useFormat();
  return (
    <Container width="narrow" className="py-6">
      <Row gap="md">
        <Col cols={12}>
          <h1 className="m-0 text-title font-semibold">Pedido #{order.id}</h1>
          <p className="m-0 text-body text-muted-foreground">
            {order.customer} · {formatNumber("currency", order.total)}
          </p>
        </Col>
        {/* Lado a lado a partir de \`sm\` (640px); no celular, o andamento vem primeiro. */}
        <Col cols={12} sm={7}>
          <Card headingLevel={2} title="Andamento" className="h-full">
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {steps.map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={\`mt-1.5 size-2.5 shrink-0 rounded-full \${step.done ? "bg-primary" : "border border-border"}\`}
                  />
                  <span className="flex flex-col">
                    <span className="text-body">{step.label}</span>
                    <span className="text-meta text-muted-foreground tabular-nums">
                      {step.when}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </Col>
        <Col cols={12} sm={5}>
          <Card headingLevel={2} title="Entrega" className="h-full">
            <div className="flex flex-col gap-2 text-body">
              <Chip variant="tonal" color="progress" density="compact" className="self-start">
                {order.status.label}
              </Chip>
              <span className="flex items-center gap-2">
                <TruckIcon aria-hidden className="size-4 text-muted-foreground" />
                Rota Centro, manhã
              </span>
              <span className="flex items-center gap-2">
                <PackageCheckIcon aria-hidden className="size-4 text-muted-foreground" />3 volumes
              </span>
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
`,l={toc:[{id:`a-tela-inteira`,title:`A tela inteira`,level:2},{id:`painel-da-loja`,title:`Painel da loja`,level:3},{id:`fora-da-casca`,title:`Fora da casca`,level:2},{id:`portal-do-cliente`,title:`Portal do cliente`,level:3}]};function u(e){let t={a:`a`,code:`code`,h2:`h2`,p:`p`,pre:`pre`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(t.p,{children:`Quatro peças montam o layout, cada uma num nível: a casca do app, a página, a largura e a grade.`}),`
`,(0,a.jsxs)(t.table,{children:[(0,a.jsx)(t.thead,{children:(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.th,{children:`Peça`}),(0,a.jsx)(t.th,{children:`Nível`}),(0,a.jsx)(t.th,{children:`O que resolve`})]})}),(0,a.jsxs)(t.tbody,{children:[(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.a,{href:`/componentes/app-shell`,children:(0,a.jsx)(t.code,{children:`AppShell`})})}),(0,a.jsx)(t.td,{children:`o app`}),(0,a.jsx)(t.td,{children:`barra do topo, navegação lateral, navegação de baixo no celular`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.a,{href:`/componentes/page`,children:(0,a.jsx)(t.code,{children:`Page`})})}),(0,a.jsx)(t.td,{children:`cada tela`}),(0,a.jsx)(t.td,{children:`título, descrição, ações, abas e avisos; a largura do conteúdo`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.a,{href:`/componentes/row`,children:(0,a.jsx)(t.code,{children:`Container`})})}),(0,a.jsx)(t.td,{children:`um trecho`}),(0,a.jsx)(t.td,{children:`limita e centra a largura, com as calhas laterais`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsxs)(t.a,{href:`/componentes/row`,children:[(0,a.jsx)(t.code,{children:`Row`}),` e `,(0,a.jsx)(t.code,{children:`Col`})]})}),(0,a.jsx)(t.td,{children:`o conteúdo`}),(0,a.jsx)(t.td,{children:`grade de 12 colunas, com a largura de cada coluna por breakpoint`})]})]})]}),`
`,(0,a.jsx)(t.h2,{id:`a-tela-inteira`,children:`A tela inteira`}),`
`,(0,a.jsxs)(t.p,{children:[`O `,(0,a.jsx)(t.code,{children:`KitProvider`}),` e o `,(0,a.jsx)(t.code,{children:`AppShell`}),` ficam na raiz e não mudam entre as rotas; o router troca só o que vai dentro do `,(0,a.jsx)(t.code,{children:`AppShell`}),`. Abaixo de `,(0,a.jsx)(t.code,{children:`md`}),` (768px), a navegação lateral vira gaveta, aberta pelo botão da barra, e a navegação de baixo aparece com os itens `,(0,a.jsx)(t.code,{children:`mobile: true`}),`. Troque a largura na barra do exemplo.`]}),`
`,(0,a.jsx)(i,{title:`Painel da loja`,example:r(`layout-do-app-app`,{"app.tsx":o,"orders.ts":s},{layout:`app`}),id:`painel-da-loja`}),`
`,(0,a.jsxs)(t.p,{children:[`A casca lê a navegação de um lugar só: a `,(0,a.jsx)(t.code,{children:`nav`}),` do `,(0,a.jsx)(t.code,{children:`AppShell`}),` alimenta a `,(0,a.jsx)(t.code,{children:`Drawer`}),` e a `,(0,a.jsx)(t.code,{children:`BottomNav`}),`, e o item ativo sai do `,(0,a.jsx)(t.code,{children:`currentPath`}),` do provider.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<KitProvider currentPath={path} linkRenderer={linkRenderer}>
  <AppShell
    nav={nav}
    appBar={<AppBar brand={brand} />}
    start={<Drawer />}
    mobileNav={<BottomNav />}
  >
    {path === "/inicio" ? <HomePage /> : <OtherPage path={path} />}
  </AppShell>
</KitProvider>
`})}),`
`,(0,a.jsxs)(t.p,{children:[`Cada rota devolve uma `,(0,a.jsx)(t.code,{children:`Page`}),`. Ela dá as calhas laterais e, com `,(0,a.jsx)(t.code,{children:`width`}),`, limita a largura do conteúdo (`,(0,a.jsx)(t.code,{children:`contained`}),` até 1152px, `,(0,a.jsx)(t.code,{children:`narrow`}),` até 768px; o padrão, `,(0,a.jsx)(t.code,{children:`"full"`}),`, usa toda); dentro dela, a `,(0,a.jsx)(t.code,{children:`Row`}),` reparte o espaço e cada `,(0,a.jsx)(t.code,{children:`Col`}),` diz quantos doze avos ocupa em cada breakpoint.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<Page
  title="Início"
  width="contained"
  description={\`\${summary.month} · loja Centro\`}
  primaryAction={{
    id: "novo",
    label: "Novo pedido",
    icon: <PlusIcon aria-hidden />,
    onSelect: () => {},
  }}
>
  <Row gap="md">
    {/* Uma métrica por linha no celular, duas a partir de \`sm\`, quatro a partir de \`lg\`. */}
    <Col cols={12} sm={6} lg={3}>
      <Card className="h-full">
        <Metric label="Pedidos no mês" value={summary.orders} format="integer" />
      </Card>
    </Col>
    <Col cols={12} sm={6} lg={3}>
      <Card className="h-full">
        <Metric label="Faturamento" value={summary.revenue} format="currency" />
      </Card>
    </Col>
    <Col cols={12} sm={6} lg={3}>
      <Card className="h-full">
        <Metric label="Aguardando pagamento" value={summary.awaitingPayment} format="integer" />
      </Card>
    </Col>
    <Col cols={12} sm={6} lg={3}>
      <Card className="h-full">
        <Metric label="Entregas atrasadas" value={summary.lateDeliveries} format="integer" />
      </Card>
    </Col>
    {/* A lista ocupa 2/3 a partir de \`lg\`; no celular, as duas empilham. */}
    <Col cols={12} lg={8}>
      <Card headingLevel={2} title="Pedidos recentes" className="h-full">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {recentOrders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
              <span className="flex min-w-0 flex-1 basis-40 flex-col">
                <span className="break-words text-body">{order.customer}</span>
                <span className="text-meta text-muted-foreground tabular-nums">
                  #{order.id}
                </span>
              </span>
              <Chip variant="tonal" color={order.status.color} density="compact">
                {order.status.label}
              </Chip>
              <span className="text-body tabular-nums">
                {formatNumber("currency", order.total)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </Col>
    <Col cols={12} lg={4}>
      <Card headingLevel={2} title="Entregas atrasadas" className="h-full">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {lateDeliveries.map((delivery) => (
            <li key={delivery.id} className="flex items-center gap-3 py-3 text-body">
              <span className="min-w-0 flex-1 break-words">{delivery.customer}</span>
              <Chip variant="tonal" color="warning" density="compact">
                {delivery.delay}
              </Chip>
            </li>
          ))}
        </ul>
      </Card>
    </Col>
  </Row>
</Page>
`})}),`
`,(0,a.jsxs)(t.p,{children:[`A largura das colunas segue a tela por padrão. Dentro de um painel do `,(0,a.jsx)(t.code,{children:`SplitLayout`}),` ou de uma `,(0,a.jsx)(t.code,{children:`Drawer`}),`, segue a largura do painel: o detalhe está em `,(0,a.jsx)(t.a,{href:`/componentes/row`,children:`Row e Col`}),`.`]}),`
`,(0,a.jsx)(t.h2,{id:`fora-da-casca`,children:`Fora da casca`}),`
`,(0,a.jsxs)(t.p,{children:[`Uma tela sem navegação (o portal do cliente, um link público, a tela de entrada) usa o `,(0,a.jsx)(t.code,{children:`Container`}),` direto, sem `,(0,a.jsx)(t.code,{children:`AppShell`}),` nem `,(0,a.jsx)(t.code,{children:`Page`}),`. `,(0,a.jsx)(t.code,{children:`width="narrow"`}),` limita a 768px, bom para leitura e formulários curtos.`]}),`
`,(0,a.jsx)(i,{title:`Portal do cliente`,example:r(`layout-do-app-portal`,{"portal.tsx":c,"orders.ts":s},{layout:`app`,height:`content`}),id:`portal-do-cliente`}),`
`,(0,a.jsxs)(t.p,{children:[`Para uma tela de duas colunas que rolam separadas (lista e detalhe, conversa e contexto), use o `,(0,a.jsx)(t.a,{href:`/componentes/split-layout`,children:(0,a.jsx)(t.code,{children:`SplitLayout`})}),`; para empilhar com espaço regular, o `,(0,a.jsx)(t.a,{href:`/componentes/stack`,children:(0,a.jsx)(t.code,{children:`Stack`})}),`.`]})]})}var d=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(u,{...e})}):u(e)});export{d as default,l as handle};