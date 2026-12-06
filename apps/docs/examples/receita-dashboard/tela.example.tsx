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
        {/* #region periodo */}
        <ButtonToggle
          label="Período"
          mandatory
          value={[period]}
          onValueChange={([value]) => value && setPeriod(value as Period)}
          items={periods.map(({ value, label }) => ({ value, label }))}
        />
        {/* #endregion */}
        {/* Um cartão por linha no celular, dois a partir de `sm` e quatro a partir de `xl`. */}
        <Row gap="md">
          {metrics.map((metric) => (
            <Col key={metric.label} cols={12} sm={6} xl={3}>
              <Card className="h-full">
                {/* #region metrica */}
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
                {/* #endregion */}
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

export default function SalesDashboardRecipe() {
  const { path, linkRenderer } = useFakeRouter("/painel");
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/painel" ? <SalesPage /> : <OtherPage path={path} />}
    </StoreShell>
  );
}
