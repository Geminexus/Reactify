import {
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
// `mobile: true` marca os itens que cabem na barra de baixo do celular.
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

/** A página de início: cabeçalho da `Page` e a grade de `Row` e `Col`. */
function HomePage() {
  const { formatNumber } = useFormat();
  return (
    // #region page
    <Page
      title="Início"
      width="contained"
      description={`${summary.month} · loja Centro`}
      primaryAction={{
        id: "novo",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => {},
      }}
    >
      <Row gap="md">
        {/* Uma métrica por linha no celular, duas a partir de `sm`, quatro a partir de `lg`. */}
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
        {/* A lista ocupa 2/3 a partir de `lg`; no celular, as duas empilham. */}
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
  // No app, o caminho e o `<Link>` vêm do router; aqui, um estado faz o papel dele.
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
