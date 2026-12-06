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

export default function OrderListScreen() {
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
                description: "Esta tela fica para depois: comece pelos pedidos.",
              }}
            />
          )}
        </Page>
      </AppShell>
    </KitProvider>
  );
}
