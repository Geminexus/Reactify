import { useState } from "react";
import { z } from "zod";
import { CircleCheckIcon, HourglassIcon, OctagonXIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { AppShell } from "./app-shell/app-shell";
import { Brand, Routed, UserCard, flatNav } from "./app-shell/app-shell-layouts.fixtures";
import { AppBar } from "./app-bar/app-bar";
import { Drawer } from "./drawer/drawer";
import { Page } from "./page/page";
import { Col, Row } from "./row/row";
import { SplitLayout } from "./split-layout/split-layout";
import { Card } from "../content/card/card";
import { DataTable, type DataTableProps, type TableState } from "../data/data-table/data-table";
import type { ColumnConfig } from "../data/data-table/columns";
import { Metric } from "../data/metric/metric";
import { FormBuilder } from "../form/form-builder";
import type { FormSection } from "../form/form-sections";
import preview from "../../../../../apps/docs/.storybook/preview";

/*
 * Receitas de layout: o que uma tela real monta com as peças da casca. O
 * corte de cada uma está na descrição da story.
 */

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;

const rect = (element: Element) => element.getBoundingClientRect();

const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

interface OrderRow {
  id: string;
  code: string;
  customer: string;
  status: "paid" | "waiting" | "late";
  total: number;
}

const orders: OrderRow[] = [
  { id: "o1", code: "PED-1042", customer: "Mercado Boa Vista", status: "waiting", total: 1880.6 },
  { id: "o2", code: "PED-1041", customer: "Padaria Estrela", status: "paid", total: 412.9 },
  { id: "o3", code: "PED-1040", customer: "Casa & Cia", status: "late", total: 2290 },
  { id: "o4", code: "PED-1039", customer: "Oficina do Zé", status: "paid", total: 735.5 },
  { id: "o5", code: "PED-1038", customer: "Papelaria Central", status: "paid", total: 158.3 },
];

const orderColumns: ColumnConfig<OrderRow>[] = [
  {
    id: "code",
    header: "Pedido",
    type: "custom",
    priority: 2,
    cell: (row) => <span className="font-mono text-meta">{row.code}</span>,
  },
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
      waiting: { label: "Aguardando", color: "warning", icon: <HourglassIcon /> },
      late: { label: "Atrasado", color: "danger", icon: <OctagonXIcon /> },
    },
  },
  { id: "total", header: "Total", type: "number", format: "currency", priority: 2 },
];

const loaded: DataTableProps<unknown>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

function OrdersTable() {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  return (
    <DataTable<OrderRow>
      mode="client"
      rows={orders}
      columns={orderColumns}
      getRowId={(row) => row.id}
      query={loaded}
      state={state}
      onStateChange={setState}
      empty={{ title: "Nenhum pedido" }}
    />
  );
}

function OrdersDashboard() {
  return (
    <Routed nav={flatNav}>
      {(route) => (
        <AppShell
          // A marca fica só na drawer; a app bar leva o título da área.
          appBar={<AppBar title="Vendas" />}
          start={
            <Drawer
              header={<Brand />}
              footer={<UserCard />}
              nav={flatNav}
              activeId={route.activeId}
            />
          }
        >
          <Page
            title="Pedidos"
            description="Resumo da semana e pedidos recentes."
            primaryAction={{ id: "new", label: "Novo pedido", onSelect: fn() }}
          >
            <div className="flex flex-col gap-6">
              <Row gap="md" data-testid="metrics">
                <Col cols={12} sm={6} lg={3}>
                  <Metric label="Pedidos" value={128} format="integer" />
                </Col>
                <Col cols={12} sm={6} lg={3}>
                  <Metric label="Receita" value={48210.5} format="currency" />
                </Col>
                <Col cols={12} sm={6} lg={3}>
                  <Metric label="Em atraso" value={4} format="integer" />
                </Col>
                <Col cols={12} sm={6} lg={3}>
                  <Metric label="Ticket médio" value={376.6} format="currency" />
                </Col>
              </Row>
              <OrdersTable />
            </div>
          </Page>
        </AppShell>
      )}
    </Routed>
  );
}

const meta = preview.meta({
  title: "Cascas/Receitas de layout",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Telas inteiras montadas com as peças de layout: a casca, a `Page`, `Row` e `Col`, o `SplitLayout`, a `SaveBar` do `FormBuilder` e a tabela. Cada story diz em que largura a composição muda.",
      },
    },
  },
});

export const PainelDePedidos = meta.story({
  name: "Painel de pedidos",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Casca com `Page`, métricas em `Row` e `Col` e a tabela de pedidos. Corte: de 1024px (`lg`) para cima as quatro métricas ficam numa linha; de 640px (`sm`) a 1023px, duas por linha; abaixo de 640px, uma por linha. A tabela vira cartões abaixo de 672px de contêiner.",
      },
    },
  },
  render: () => <OrdersDashboard />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("PED-1042")).toBeVisible();
    const metrics = within(canvas.getByTestId("metrics"));
    const tops = ["Pedidos", "Receita", "Em atraso", "Ticket médio"].map((label) =>
      Math.round(rect(metrics.getByText(label)).top),
    );
    await expect(new Set(tops).size).toBe(1);
  },
});

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  document: z.string().min(1, "Informe o CNPJ."),
  email: z.string().min(1, "Informe o e-mail."),
  phone: z.string().optional(),
  street: z.string().min(1, "Informe a rua."),
  city: z.string().min(1, "Informe a cidade."),
});

const customerSections: FormSection<z.infer<typeof customerSchema>>[] = [
  {
    title: "Dados do cliente",
    fields: [
      { type: "text", name: "name", label: "Razão social", colSpan: 12 },
      { type: "text", name: "document", label: "CNPJ", colSpan: 6 },
      { type: "text", name: "phone", label: "Telefone", colSpan: 6 },
      { type: "text", name: "email", label: "E-mail de cobrança", colSpan: 12 },
    ],
  },
  {
    title: "Endereço",
    fields: [
      { type: "text", name: "street", label: "Rua", colSpan: 6 },
      { type: "text", name: "city", label: "Cidade", colSpan: 6 },
    ],
  },
];

export const FormularioDeCliente = meta.story({
  name: "Formulário de cliente",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "`Page` de edição com o `FormBuilder` em duas colunas e a `SaveBar` no pé. Corte: de 768px (`md`) para cima os campos de `colSpan` 6 ficam lado a lado; abaixo, um por linha. A barra só aparece com alteração pendente.",
      },
    },
  },
  render: () => (
    <Page title="Cliente" description="Mercado Boa Vista" width="narrow">
      {/* As seções do FormBuilder são h3: o h2 oculto mantém a ordem dos títulos. */}
      <h2 className="sr-only">Cadastro</h2>
      <FormBuilder
        schema={customerSchema}
        sections={customerSections}
        defaultValues={{
          name: "Mercado Boa Vista Ltda",
          document: "12.345.678/0001-90",
          phone: "(62) 3200-1234",
          email: "financeiro@boavista.example",
          street: "Rua das Palmeiras, 120",
          city: "Goiânia",
        }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }}
        saveBar
      />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const document = canvas.getByRole("textbox", { name: "CNPJ" });
    const phone = canvas.getByRole("textbox", { name: "Telefone" });
    await expect(Math.round(rect(document).top)).toBe(Math.round(rect(phone).top));
    await expect(canvas.queryByRole("region", { name: "Alterações não salvas" })).toBeNull();
    const city = canvas.getByRole("textbox", { name: "Cidade" });
    await userEvent.type(city, " de Goiás");
    await userEvent.click(await canvas.findByRole("button", { name: "Descartar" }));
    await waitFor(() =>
      expect(canvas.queryByRole("region", { name: "Alterações não salvas" })).toBeNull(),
    );
    await expect(city).toHaveValue("Goiânia");
  },
});

const invoiceCustomers = [
  "Mercado Boa Vista",
  "Padaria Estrela",
  "Casa & Cia",
  "Oficina do Zé",
  "Papelaria Central",
];

// Trinta faturas: a lista passa da altura da tela e o `main` rola.
const invoices = Array.from({ length: 30 }, (_, index) => ({
  id: `f${index + 1}`,
  code: `Fatura #${1093 - index}`,
  customer: invoiceCustomers[index % invoiceCustomers.length],
  total: 280 + ((index * 731) % 2600) + 0.3,
}));

// Itens da fatura aberta: o detalhe também passa da altura do `main`.
const invoiceLines = Array.from({ length: 24 }, (_, index) => ({
  id: `l${index + 1}`,
  product: `Produto ${String(index + 1).padStart(2, "0")}`,
  total: 40 + ((index * 37) % 180),
}));

function InvoiceMaster() {
  const [selected, setSelected] = useState(invoices[0].id);
  const current = invoices.find((invoice) => invoice.id === selected) ?? invoices[0];
  return (
    <div className="p-4">
      <SplitLayout
        sticky="end"
        stickyOffset="1rem"
        asideLabel="Detalhe da fatura"
        aside={
          <Card density="compact" title={current.code} headingLevel={2}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
              <dt className="text-muted-foreground">Cliente</dt>
              <dd className="text-right">{current.customer}</dd>
              {invoiceLines.map((line) => (
                <div key={line.id} className="contents">
                  <dt className="text-muted-foreground">{line.product}</dt>
                  <dd className="text-right tabular-nums">{money(line.total)}</dd>
                </div>
              ))}
              <dt className="text-muted-foreground">Total</dt>
              <dd className="text-right tabular-nums" data-testid="invoice-total">
                {money(current.total)}
              </dd>
            </dl>
          </Card>
        }
      >
        <Card variant="plain" title="Faturas" headingLevel={2}>
          <ul className="flex flex-col divide-y divide-border">
            {invoices.map((invoice) => (
              <li key={invoice.id}>
                <button
                  type="button"
                  aria-pressed={invoice.id === selected}
                  onClick={() => setSelected(invoice.id)}
                  className="flex w-full items-center justify-between gap-4 rounded-sm px-2 py-4 text-left text-body hover:bg-muted focus-visible:focus-outline-inset aria-pressed:bg-muted"
                >
                  <span>{invoice.code}</span>
                  <span className="text-muted-foreground">{invoice.customer}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </SplitLayout>
    </div>
  );
}

export const ListaEDetalhe = meta.story({
  name: "Lista e detalhe",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          '`SplitLayout` com a lateral presa (`sticky="end"`) dentro do `AppShell`: a lista de faturas rola no `main` e o detalhe do item escolhido fica à vista. A lateral mais alta que o `main` rola por dentro e para no pé dele (`--shell-main-height`), não no da tela. Corte: de 1024px (`lg`) para cima as colunas ficam lado a lado e a lateral acompanha a rolagem; abaixo, empilham, com o detalhe depois da lista, e nada fica preso.',
      },
    },
  },
  render: () => (
    <AppShell appBar={<AppBar brand={<Brand />} />}>
      <InvoiceMaster />
    </AppShell>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const aside = canvas.getByRole("complementary", { name: "Detalhe da fatura" });
    await expect(within(aside).getByText("Fatura #1093")).toBeVisible();
    await expect(rect(aside).left).toBeGreaterThan(rect(canvas.getByText("Faturas")).left);
    await userEvent.click(canvas.getByRole("button", { name: /Fatura #1091/ }));
    await expect(within(aside).getByText("Casa & Cia")).toBeVisible();
    // Com o `main` rolado até o meio (o painel preso no topo, longe do fim da
    // lista), o pé do painel fica dentro do `main`.
    const main = canvas.getByRole("main");
    main.scrollTop = (main.scrollHeight - main.clientHeight) / 2;
    await waitFor(() => expect(rect(aside).bottom).toBeLessThanOrEqual(rect(main).bottom + 1));
  },
});

const summaryCards = [
  { title: "Estoque", figure: "1.248 itens", note: "12 abaixo do mínimo" },
  { title: "Entregas", figure: "37 em rota", note: "4 atrasadas" },
  { title: "Faturas", figure: "R$ 18.400", note: "8 vencem esta semana" },
  { title: "Tarefas", figure: "9 abertas", note: "2 para hoje" },
  { title: "Clientes", figure: "214 ativos", note: "6 novos no mês" },
  { title: "Produtos", figure: "96 no catálogo", note: "3 sem foto" },
];

export const ResumoEmCartoes = meta.story({
  name: "Resumo em cartões",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Cartões em `Row` e `Col` com `cols={12} sm={6} lg={4}`. Corte: de 1024px (`lg`) para cima, três por linha; de 640px (`sm`) a 1023px, dois; abaixo de 640px, um por linha.",
      },
    },
  },
  render: () => (
    <Page title="Resumo" description="Visão geral da operação.">
      <Row gap="md" data-testid="cards">
        {summaryCards.map((card) => (
          <Col key={card.title} cols={12} sm={6} lg={4}>
            <Card density="compact" title={card.title} headingLevel={2} className="h-full">
              <p className="text-title font-semibold tabular-nums">{card.figure}</p>
              <p className="text-meta text-muted-foreground">{card.note}</p>
            </Card>
          </Col>
        ))}
      </Row>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = (name: string) => rect(canvas.getByRole("heading", { name })).top;
    await expect(Math.round(heading("Estoque"))).toBe(Math.round(heading("Faturas")));
    await expect(heading("Clientes")).toBeGreaterThan(heading("Estoque"));
  },
});

export const Configuracoes = meta.story({
  name: "Configurações",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          '`Page` com `width="narrow"`: o conteúdo para em 48rem (768px) e fica centrado, para leitura e formulário curto. Corte: acima de 768px de contêiner a página para de crescer; abaixo, ocupa a largura toda.',
      },
    },
  },
  render: () => (
    <Page
      title="Configurações"
      description="Preferências da conta e dos avisos."
      width="narrow"
      data-testid="config"
    >
      <div className="flex flex-col gap-4">
        <Card title="Notificações" headingLevel={2}>
          <p className="text-body text-muted-foreground">
            Avisos de entregas atrasadas e de faturas a vencer, por e-mail.
          </p>
        </Card>
        <Card title="Estoque" headingLevel={2}>
          <p className="text-body text-muted-foreground">
            Mínimo padrão de unidades por produto antes do alerta de reposição.
          </p>
        </Card>
      </div>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByTestId("config").querySelector("[data-slot=container]");
    if (!page) throw new Error("contêiner da página não encontrado");
    await expect(rect(page).width).toBeLessThanOrEqual(768);
    await expect(rect(page).width).toBeLessThan(rect(canvasElement).width);
    await expect(canvas.getByRole("heading", { name: "Notificações" })).toBeVisible();
  },
});
