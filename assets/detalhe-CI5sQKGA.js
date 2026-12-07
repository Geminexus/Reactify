import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{t as i}from"./doc-example-5E_SVwDw.js";var a=t(),o=`// A casca da loja, cópia idêntica nas 5 receitas (cada exemplo só importa da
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
// Clientes e Configurações ficam sem \`mobile\`: no celular, entram no "Mais"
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
 * No app, o caminho e o \`<Link>\` vêm do router (React Router, Next,
 * TanStack); aqui, um estado faz o papel dele.
 */
export function useFakeRouter(initialPath: string) {
  const [path, setPath] = useState(initialPath);
  // Estável: um \`linkRenderer\` novo a cada render redesenharia tudo que lê o kit.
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
  const root = \`/\${path.split("/")[1] ?? ""}\`;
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
`,s=`export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  sku: string;
  product: string;
  quantity: number;
  price: number;
}

export interface OrderEvent {
  id: string;
  title: string;
  author: string;
  at: string;
}

export interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  createdAt: string;
  payment: string;
  shipping: number;
  status: OrderStatus;
  items: OrderItem[];
  history: OrderEvent[];
}

export const statusStamps = {
  awaitingPayment: { label: "Aguardando pagamento", color: "warning" },
  picking: { label: "Em separação", color: "progress" },
  shipped: { label: "Enviado", color: "info" },
  delivered: { label: "Entregue", color: "success" },
  cancelled: { label: "Cancelado", color: "neutral" },
} as const;

// O próximo passo de cada situação: o rótulo do botão e o evento que ele grava.
export const nextStep: Partial<
  Record<OrderStatus, { label: string; event: string; status: OrderStatus }>
> = {
  awaitingPayment: {
    label: "Confirmar pagamento",
    event: "Pagamento confirmado",
    status: "picking",
  },
  picking: { label: "Despachar", event: "Pedido despachado", status: "shipped" },
  shipped: { label: "Confirmar entrega", event: "Entrega confirmada", status: "delivered" },
};

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    email: "compras@bompreco.com.br",
    phone: "(31) 3224-8810",
    address: "Rua dos Guajajaras, 1470 — Barro Preto",
    city: "Belo Horizonte, MG",
    createdAt: "2026-12-04T09:12:00",
    payment: "Boleto, 28 dias",
    shipping: 48.9,
    status: "picking",
    items: [
      { sku: "CAF-1KG", product: "Café torrado em grãos 1 kg", quantity: 6, price: 64.9 },
      { sku: "ACU-5KG", product: "Açúcar cristal 5 kg", quantity: 4, price: 27.5 },
      { sku: "FIL-103", product: "Filtro de papel 103 com 30", quantity: 12, price: 6.8 },
      { sku: "LEI-1L", product: "Leite integral 1 L, caixa com 12", quantity: 3, price: 71.4 },
      { sku: "BIS-AMA", product: "Biscoito amanteigado 400 g", quantity: 10, price: 12.9 },
    ],
    history: [
      {
        id: "e4",
        title: "Separação começou no Depósito Norte",
        author: "Carla Dias",
        at: "2026-12-05T08:40:00",
      },
      { id: "e3", title: "Pagamento confirmado", author: "Financeiro", at: "2026-12-04T16:05:00" },
      {
        id: "e2",
        title: "Boleto enviado ao cliente",
        author: "Sistema",
        at: "2026-12-04T09:13:00",
      },
      {
        id: "e1",
        title: "Pedido criado pelo site",
        author: "Mercado Bom Preço",
        at: "2026-12-04T09:12:00",
      },
    ],
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    email: "pedidos@trigofino.com.br",
    phone: "(41) 3018-2290",
    address: "Avenida Sete de Setembro, 3215 — Centro",
    city: "Curitiba, PR",
    createdAt: "2026-12-03T14:30:00",
    payment: "Pix",
    shipping: 0,
    status: "awaitingPayment",
    items: [
      { sku: "FAR-25K", product: "Farinha de trigo tipo 1, 25 kg", quantity: 2, price: 119.9 },
      { sku: "FER-500", product: "Fermento biológico seco 500 g", quantity: 3, price: 24.5 },
    ],
    history: [
      {
        id: "e1",
        title: "Pedido criado pelo aplicativo",
        author: "Padaria Trigo Fino",
        at: "2026-12-03T14:30:00",
      },
    ],
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    email: "contato@serraazul.com.br",
    phone: "(81) 3426-1177",
    address: "Rua da Aurora, 295 — Boa Vista",
    city: "Recife, PE",
    createdAt: "2026-12-01T10:02:00",
    payment: "Cartão de crédito, 3 vezes",
    shipping: 62.4,
    status: "delivered",
    items: [
      { sku: "CAF-1KG", product: "Café torrado em grãos 1 kg", quantity: 20, price: 64.9 },
      { sku: "XIC-090", product: "Xícara de porcelana 90 ml", quantity: 24, price: 18.9 },
    ],
    history: [
      {
        id: "e4",
        title: "Entrega confirmada",
        author: "Transportadora Rota 3",
        at: "2026-12-03T11:20:00",
      },
      { id: "e3", title: "Pedido despachado", author: "Bruno Lima", at: "2026-12-02T07:55:00" },
      { id: "e2", title: "Pagamento aprovado", author: "Financeiro", at: "2026-12-01T10:03:00" },
      {
        id: "e1",
        title: "Pedido criado pelo site",
        author: "Café Serra Azul",
        at: "2026-12-01T10:02:00",
      },
    ],
  },
];

export const subtotal = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
`,c=`import {
  Breadcrumbs,
  Card,
  Chip,
  Col,
  List,
  Page,
  Row,
  toast,
  useFormat,
} from "@geminexus/reactify";
import { BanIcon, CircleCheckIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { OtherPage, StoreShell, useFakeRouter } from "./loja";
import { nextStep, orders as initialOrders, statusStamps, subtotal, type Order } from "./pedido";

// Um par rótulo e valor dos cartões do resumo.
function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-meta text-muted-foreground">{label}</dt>
      <dd className="m-0 text-body text-foreground">{children}</dd>
    </div>
  );
}

function Summary({ order }: { order: Order }) {
  const { formatNumber } = useFormat();
  const sub = subtotal(order);
  return (
    // Um cartão por linha no celular; Cliente e Entrega lado a lado a partir de \`md\`.
    <Row gap="md">
      <Col cols={12} md={6}>
        <Card headingLevel={2} title="Cliente" className="h-full">
          <dl className="m-0 flex flex-col gap-3">
            <Detail label="Razão social">{order.customer}</Detail>
            <Detail label="E-mail">
              <span className="break-all">{order.email}</span>
            </Detail>
            <Detail label="Telefone">
              <span className="tabular-nums">{order.phone}</span>
            </Detail>
          </dl>
        </Card>
      </Col>
      <Col cols={12} md={6}>
        <Card headingLevel={2} title="Entrega" className="h-full">
          <dl className="m-0 flex flex-col gap-3">
            <Detail label="Endereço">{order.address}</Detail>
            <Detail label="Cidade">{order.city}</Detail>
            <Detail label="Pagamento">{order.payment}</Detail>
          </dl>
        </Card>
      </Col>
      <Col cols={12}>
        <Card headingLevel={2} title="Valores">
          <dl className="m-0 flex flex-col gap-2 tabular-nums">
            <div className="flex justify-between gap-4 text-body">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="m-0">{formatNumber("currency", sub)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-body">
              <dt className="text-muted-foreground">Frete</dt>
              <dd className="m-0">
                {order.shipping === 0 ? "Grátis" : formatNumber("currency", order.shipping)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-2 text-body font-semibold">
              <dt>Total</dt>
              <dd className="m-0">{formatNumber("currency", sub + order.shipping)}</dd>
            </div>
          </dl>
        </Card>
      </Col>
    </Row>
  );
}

function OrderPage({ order, onChange }: { order: Order; onChange: (order: Order) => void }) {
  const { formatDate, formatNumber } = useFormat();
  const stamp = statusStamps[order.status];
  const step = nextStep[order.status];
  const open = order.status === "awaitingPayment" || order.status === "picking";
  // Cada mudança de situação entra no topo do histórico.
  const record = (title: string, status: Order["status"]) =>
    onChange({
      ...order,
      status,
      history: [
        { id: \`e\${order.history.length + 1}\`, title, author: "Você", at: new Date().toISOString() },
        ...order.history,
      ],
    });

  return (
    <Page
      // #region trilha
      breadcrumbs={
        <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: \`#\${order.id}\` }]} />
      }
      // #endregion
      title={order.customer}
      // #region meta
      meta={
        <>
          <span className="font-mono text-foreground">#{order.id}</span>
          <Chip variant="stamp" density="compact" color={stamp.color}>
            {stamp.label}
          </Chip>
          <span className="tabular-nums">{formatDate(order.createdAt, "datetime")}</span>
        </>
      }
      // #endregion
      // Entregue ou cancelado, o pedido não tem próximo passo: sem ação principal.
      // #region acao-principal
      primaryAction={
        step && {
          id: "avancar",
          label: step.label,
          icon: <CircleCheckIcon aria-hidden />,
          onSelect: () => {
            record(step.event, step.status);
            toast.success(\`Pedido #\${order.id}: \${step.event.toLowerCase()}\`);
          },
        }
      }
      // #endregion
      actions={[
        {
          id: "imprimir",
          label: "Imprimir etiqueta",
          icon: <PrinterIcon aria-hidden />,
          onSelect: () => toast("Etiqueta na fila da impressora"),
        },
        // #region cancelar
        {
          id: "cancelar",
          label: "Cancelar pedido",
          icon: <BanIcon aria-hidden />,
          destructive: true,
          disabled: open ? false : "Pedido enviado, entregue ou cancelado não se cancela.",
          confirm: {
            title: \`Cancelar o pedido #\${order.id}?\`,
            description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
          },
          onSelect: () => record("Pedido cancelado", "cancelled"),
        },
        // #endregion
      ]}
      tabs={{
        label: "Seções do pedido",
        tabs: [
          { value: "resumo", label: "Resumo", content: <Summary order={order} /> },
          {
            value: "itens",
            label: "Itens",
            count: order.items.length,
            content: (
              <List
                label="Itens do pedido"
                divider="line"
                items={order.items}
                render={(item) => ({
                  id: item.sku,
                  title: item.product,
                  description: \`\${item.sku} · \${item.quantity} × \${formatNumber("currency", item.price)}\`,
                  details: (
                    <span className="tabular-nums">
                      {formatNumber("currency", item.quantity * item.price)}
                    </span>
                  ),
                })}
              />
            ),
          },
          // #region historico
          {
            value: "historico",
            label: "Histórico",
            count: order.history.length,
            // O histórico é uma lista do mais novo ao mais antigo.
            content: (
              <List
                label="Histórico do pedido"
                divider="line"
                items={order.history}
                render={(event) => ({
                  id: event.id,
                  title: event.title,
                  description: \`\${event.author} · \${formatDate(event.at, "datetime")}\`,
                })}
              />
            ),
          },
          // #endregion
        ],
      }}
    />
  );
}

function OrdersPage({ orders }: { orders: Order[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Page title="Pedidos" description="Abra um pedido para ver o detalhe.">
      <List
        label="Pedidos"
        divider="line"
        items={orders}
        render={(order) => ({
          id: order.id,
          title: order.customer,
          description: \`#\${order.id} · \${formatDate(order.createdAt, "date")}\`,
          href: \`/pedidos/\${order.id}\`,
          status: (
            <Chip variant="tonal" density="compact" color={statusStamps[order.status].color}>
              {statusStamps[order.status].label}
            </Chip>
          ),
          details: (
            <span className="tabular-nums">
              {formatNumber("currency", subtotal(order) + order.shipping)}
            </span>
          ),
        })}
      />
    </Page>
  );
}

export default function OrderDetailRecipe() {
  const { path, linkRenderer } = useFakeRouter("/pedidos/4821");
  // Os pedidos ficam acima das telas: voltar à lista mostra a situação nova.
  const [orders, setOrders] = useState(initialOrders);
  const order = orders.find((item) => path === \`/pedidos/\${item.id}\`);
  const update = (changed: Order) =>
    setOrders((current) => current.map((item) => (item.id === changed.id ? changed : item)));
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {order ? (
        // A \`key\` reabre a página (e a aba Resumo) ao trocar de pedido.
        <OrderPage key={order.id} order={order} onChange={update} />
      ) : path === "/pedidos" ? (
        <OrdersPage orders={orders} />
      ) : (
        <OtherPage path={path} />
      )}
    </StoreShell>
  );
}
`,l={toc:[{id:`detalhe-do-pedido`,title:`Detalhe do pedido`,level:3},{id:`1-a-casca`,title:`1. A casca`,level:2},{id:`2-os-dados`,title:`2. Os dados`,level:2},{id:`3-as-ações`,title:`3. As ações`,level:2}]};function u(e){let t={code:`code`,h2:`h2`,p:`p`,pre:`pre`,strong:`strong`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(t.p,{children:`A página de um pedido: quem comprou, para onde vai, quanto custa e o que já aconteceu. Avance a situação pelo botão principal e veja o evento entrar no histórico; a trilha volta à lista.`}),`
`,(0,a.jsx)(i,{title:`Detalhe do pedido`,example:r(`receita-detalhe-tela`,{"tela.tsx":c,"pedido.ts":s,"loja.tsx":o},{layout:`app`}),id:`detalhe-do-pedido`}),`
`,(0,a.jsxs)(t.p,{children:[(0,a.jsx)(t.strong,{children:`Onde a tela muda.`}),` Abaixo do breakpoint `,(0,a.jsx)(t.code,{children:`md`}),` (768px), a lateral vira menu, a `,(0,a.jsx)(t.code,{children:`BottomNav`}),` aparece, a ação principal ocupa a largura e os cartões Cliente e Entrega ficam um embaixo do outro. A partir de `,(0,a.jsx)(t.code,{children:`md`}),`, os dois dividem a linha. Imprimir e Cancelar ficam no menu "Mais ações", ao lado da ação principal. Numa janela larga (`,(0,a.jsx)(t.code,{children:`xl`}),`, a partir de 1280px) nada mais muda; para conferir, use `,(0,a.jsx)(t.strong,{children:`Abrir em nova aba`}),`, na barra do exemplo.`]}),`
`,(0,a.jsx)(t.h2,{id:`1-a-casca`,children:`1. A casca`}),`
`,(0,a.jsxs)(t.p,{children:[`A mesma casca das outras receitas (`,(0,a.jsx)(t.code,{children:`loja.tsx`}),`). Com o caminho `,(0,a.jsx)(t.code,{children:`/pedidos/4821`}),`, o item Pedidos fica ativo: o kit casa o caminho por segmento. A trilha leva de volta à lista.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`breadcrumbs={
  <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: \`#\${order.id}\` }]} />
}
`})}),`
`,(0,a.jsx)(t.h2,{id:`2-os-dados`,children:`2. Os dados`}),`
`,(0,a.jsxs)(t.p,{children:[`O pedido, os itens e o histórico vêm de `,(0,a.jsx)(t.code,{children:`pedido.ts`}),`. O código e o carimbo vão em `,(0,a.jsx)(t.code,{children:`meta`}),`; as abas, na prop `,(0,a.jsx)(t.code,{children:`tabs`}),` da `,(0,a.jsx)(t.code,{children:`Page`}),`, cada uma com o próprio conteúdo e a contagem. O histórico é uma `,(0,a.jsx)(t.code,{children:`List`}),` do mais novo ao mais antigo, com autor e hora formatada pelo `,(0,a.jsx)(t.code,{children:`useFormat`}),`.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`meta={
  <>
    <span className="font-mono text-foreground">#{order.id}</span>
    <Chip variant="stamp" density="compact" color={stamp.color}>
      {stamp.label}
    </Chip>
    <span className="tabular-nums">{formatDate(order.createdAt, "datetime")}</span>
  </>
}
`})}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`{
  value: "historico",
  label: "Histórico",
  count: order.history.length,
  // O histórico é uma lista do mais novo ao mais antigo.
  content: (
    <List
      label="Histórico do pedido"
      divider="line"
      items={order.history}
      render={(event) => ({
        id: event.id,
        title: event.title,
        description: \`\${event.author} · \${formatDate(event.at, "datetime")}\`,
      })}
    />
  ),
},
`})}),`
`,(0,a.jsx)(t.h2,{id:`3-as-ações`,children:`3. As ações`}),`
`,(0,a.jsxs)(t.p,{children:[`A ação principal avança a situação e grava o evento no topo do histórico (`,(0,a.jsx)(t.code,{children:`record`}),`); entregue ou cancelado, o pedido não tem próximo passo, e a ação some. Cancelar é destrutiva: fica desabilitada com o motivo depois do envio e confirma antes de rodar.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`primaryAction={
  step && {
    id: "avancar",
    label: step.label,
    icon: <CircleCheckIcon aria-hidden />,
    onSelect: () => {
      record(step.event, step.status);
      toast.success(\`Pedido #\${order.id}: \${step.event.toLowerCase()}\`);
    },
  }
}
`})}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`{
  id: "cancelar",
  label: "Cancelar pedido",
  icon: <BanIcon aria-hidden />,
  destructive: true,
  disabled: open ? false : "Pedido enviado, entregue ou cancelado não se cancela.",
  confirm: {
    title: \`Cancelar o pedido #\${order.id}?\`,
    description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
  },
  onSelect: () => record("Pedido cancelado", "cancelled"),
},
`})})]})}var d=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(u,{...e})}):u(e)});export{d as default,l as handle};