import { Card, Chip, Col, Container, Row, useFormat } from "@geminexus/reactify";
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
        {/* Lado a lado a partir de `sm` (640px); no celular, o andamento vem primeiro. */}
        <Col cols={12} sm={7}>
          <Card headingLevel={2} title="Andamento" className="h-full">
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {steps.map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={`mt-1.5 size-2.5 shrink-0 rounded-full ${step.done ? "bg-primary" : "border border-border"}`}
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
