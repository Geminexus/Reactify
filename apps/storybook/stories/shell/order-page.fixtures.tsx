import { fn } from "storybook/test";
import { HourglassIcon, PencilIcon, PlusIcon, PrinterIcon, TruckIcon, XIcon } from "lucide-react";

import type { PageProps } from "@geminexus/reactify/components/shell/page/page";
import { ActionBar } from "@geminexus/reactify/components/actions/action-bar/action-bar";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Breadcrumbs } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";

/*
 * Página de um pedido, completa, para a vitrine: a story "Página completa" da
 * Page e o conteúdo da casca do app (AppShell) usam a mesma.
 */
// Fio no topo entre as seções soltas da página; a primeira fica sem fio.
const sectionRule = "border-t border-border pt-5 first:border-t-0 first:pt-0";

const orderItems = [
  { sku: "CAN-350", name: "Caneca de cerâmica 350 ml", quantity: 24, total: "R$ 957,60" },
  { sku: "LUM-0042", name: "Luminária de mesa articulada", quantity: 2, total: "R$ 378,00" },
  { sku: "CXO-M", name: "Caixa organizadora média", quantity: 10, total: "R$ 545,00" },
];

export const orderPage = {
  breadcrumbs: (
    <Breadcrumbs
      items={[
        { label: "Início", href: "#/" },
        { label: "Pedidos", href: "#/pedidos" },
        { label: "PED-1042" },
      ]}
    />
  ),
  title: "Reposição das lojas de Goiânia",
  meta: (
    <>
      <span className="font-mono text-foreground">PED-1042</span>
      <Chip variant="stamp" density="compact" color="warning" prependIcon={<HourglassIcon />}>
        Aguardando
      </Chip>
      <span>Criado em 28/11 às 09:12</span>
    </>
  ),
  description: "Pedido com entrega expressa, até 3 dias úteis.",
  primaryAction: { id: "invoice", label: "Faturar pedido", onSelect: fn() },
  actions: [
    { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
    { id: "print", label: "Imprimir", icon: <PrinterIcon />, onSelect: fn() },
    { id: "delivery", label: "Agendar entrega", icon: <TruckIcon />, onSelect: fn() },
    {
      id: "cancel",
      label: "Cancelar pedido",
      icon: <XIcon />,
      destructive: true,
      onSelect: fn(),
    },
  ],
  tabs: {
    label: "Seções do pedido",
    tabs: [
      { value: "summary", label: "Resumo" },
      { value: "items", label: "Itens", count: 3 },
      { value: "history", label: "Histórico", count: 7 },
    ],
  },
  alerts: [
    {
      id: "payment",
      tone: "warning",
      title: "O boleto vence amanhã.",
      children: "Sem o pagamento, o pedido volta para o estoque em 48 horas.",
    },
  ],
  children: (
    <div className="flex flex-col gap-5">
      <Card
        variant="plain"
        headingLevel={2}
        title="Itens"
        subtitle="Três produtos, 36 unidades."
        headerActions={
          <ActionBar
            actions={[{ id: "add", label: "Adicionar item", icon: <PlusIcon />, onSelect: fn() }]}
          />
        }
        className={sectionRule}
      >
        <ul className="flex flex-col divide-y divide-border text-ui">
          {orderItems.map((item) => (
            <li key={item.sku} className="flex items-baseline justify-between gap-4 py-2">
              {/* Código e quantidade numa linha meta: nada fica órfão no celular. */}
              <span className="flex min-w-0 flex-col">
                {item.name}
                <span className="text-meta text-muted-foreground">
                  <span className="font-mono">{item.sku}</span> · {item.quantity} un.
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{item.total}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Entrega" density="compact" headingLevel={3}>
        <p className="text-body">
          Rua das Palmeiras, 120 · Setor Bueno · Goiânia (GO) · expresso, até 3 dias úteis.
        </p>
      </Card>
      <Card variant="plain" headingLevel={2} title="Observações" className={sectionRule}>
        <p className="max-w-[70ch] text-body text-muted-foreground">
          Entregar na doca 3, das 8h às 12h. Conferir as caixas na frente do motorista.
        </p>
      </Card>
    </div>
  ),
} satisfies PageProps;
