import {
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
    // Um cartão por linha no celular; Cliente e Entrega lado a lado a partir de `md`.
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
        { id: `e${order.history.length + 1}`, title, author: "Você", at: new Date().toISOString() },
        ...order.history,
      ],
    });

  return (
    <Page
      // #region trilha
      breadcrumbs={
        <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: `#${order.id}` }]} />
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
            toast.success(`Pedido #${order.id}: ${step.event.toLowerCase()}`);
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
            title: `Cancelar o pedido #${order.id}?`,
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
                  description: `${item.sku} · ${item.quantity} × ${formatNumber("currency", item.price)}`,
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
                  description: `${event.author} · ${formatDate(event.at, "datetime")}`,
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
          description: `#${order.id} · ${formatDate(order.createdAt, "date")}`,
          href: `/pedidos/${order.id}`,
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
  const order = orders.find((item) => path === `/pedidos/${item.id}`);
  const update = (changed: Order) =>
    setOrders((current) => current.map((item) => (item.id === changed.id ? changed : item)));
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {order ? (
        // A `key` reabre a página (e a aba Resumo) ao trocar de pedido.
        <OrderPage key={order.id} order={order} onChange={update} />
      ) : path === "/pedidos" ? (
        <OrdersPage orders={orders} />
      ) : (
        <OtherPage path={path} />
      )}
    </StoreShell>
  );
}
