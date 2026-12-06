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

export default function FirstScreen() {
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
