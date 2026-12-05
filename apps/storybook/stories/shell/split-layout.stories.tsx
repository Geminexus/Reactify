import { expect, waitFor } from "storybook/test";

import { SplitLayout } from "@geminexus/reactify/components/shell/split-layout/split-layout";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

const items = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  name: `Produto ${String(index + 1).padStart(2, "0")}`,
  qty: (index % 3) + 1,
  price: 39.9 + index * 12.5,
}));

const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ItemList() {
  return (
    <Card variant="plain" headingLevel={2} title="Itens do pedido">
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 py-4 text-body">
            <span>
              {item.name} <span className="text-muted-foreground">× {item.qty}</span>
            </span>
            <span className="tabular-nums">{money(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function OrderSummary() {
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return (
    <Card density="compact" title="Resumo do pedido" headingLevel={3}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Itens</dt>
        <dd className="text-right tabular-nums">{items.length}</dd>
        <dt className="text-muted-foreground">Frete</dt>
        <dd className="text-right tabular-nums">{money(19.9)}</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="text-right font-medium tabular-nums">{money(total + 19.9)}</dd>
      </dl>
    </Card>
  );
}

function Filters() {
  const groups = ["Categoria", "Faixa de preço", "Marca", "Avaliação", "Entrega", "Cor", "Tamanho"];
  return (
    <Card density="compact" title="Filtros" headingLevel={3}>
      <ul className="flex flex-col gap-3 text-body">
        {groups.map((group) => (
          <li key={group} className="rounded-md border border-border px-3 py-2">
            {group}
          </li>
        ))}
      </ul>
    </Card>
  );
}

// "Conteúdo fixo": a fatura fica à vista enquanto o histórico ao lado, longo,
// rola com a página.
function InvoicePreview() {
  return (
    <Card density="compact" title="Fatura #1093" headingLevel={3}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
        <dt className="text-muted-foreground">Cliente</dt>
        <dd className="text-right">Mercado Boa Vista</dd>
        <dt className="text-muted-foreground">Vencimento</dt>
        <dd className="text-right tabular-nums">15/12/2026</dd>
        <dt className="text-muted-foreground">Itens</dt>
        <dd className="text-right tabular-nums">{items.length}</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="text-right font-medium tabular-nums">{money(2846.3)}</dd>
      </dl>
    </Card>
  );
}

const history = [
  "Fatura criada",
  "Itens conferidos",
  "Desconto de 5% aplicado",
  "Enviada para aprovação",
  "Aprovada pelo financeiro",
  "Enviada ao cliente por e-mail",
  "Cliente abriu o e-mail",
  "Lembrete de vencimento enviado",
  "Boleto gerado",
  "Cliente pediu segunda via",
  "Segunda via enviada",
  "Pagamento em processamento",
];

function InvoiceHistory() {
  return (
    <Card variant="plain" title="Histórico" headingLevel={3}>
      <ol className="flex flex-col divide-y divide-border">
        {history.map((entry, index) => (
          <li key={entry} className="flex flex-col gap-0.5 py-4 text-body">
            {entry}
            <span className="text-meta text-muted-foreground tabular-nums">
              {String(index + 1).padStart(2, "0")}/12/2026
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

const meta = preview.meta({
  title: "Cascas/SplitLayout",
  component: SplitLayout,
  args: {
    asideLabel: "Resumo do pedido",
    sticky: "end",
    stickyOffset: "4",
    children: <ItemList />,
    aside: <OrderSummary />,
  },
  argTypes: {
    aside: { control: false, description: "Coluna lateral (resumo, filtros, metadados)." },
    asideLabel: { control: "text", description: "Nome acessível da lateral." },
    sticky: {
      control: "inline-radio",
      options: [undefined, "start", "end"],
      description:
        "Lado que fica preso ao rolar a página: `end` é a lateral, `start` é o conteúdo. Só a partir de `lg` (1024px).",
      table: { defaultValue: { summary: "undefined" } },
    },
    stickyOffset: {
      control: "text",
      description:
        'Distância do topo: número puro é token de espaçamento (`"4"`); valor CSS é usado como veio (`"4rem"`, `"var(--header-h)"`). Outro formato lança erro.',
      table: { defaultValue: { summary: '"4"' } },
    },
    asideWidth: {
      control: "text",
      description:
        'Largura da lateral: número puro é token de espaçamento (`"80"` = 20rem); valor CSS é usado como veio (`"18rem"`, `"30%"`). Outro formato lança erro.',
      table: { defaultValue: { summary: '"80"' } },
    },
    asideSide: {
      control: "inline-radio",
      options: ["start", "end"],
      description: "Lado da lateral. No DOM o conteúdo vem sempre primeiro.",
      table: { defaultValue: { summary: "end" } },
    },
    stackBelow: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
      description: "Breakpoint a partir do qual ficam lado a lado; abaixo dele empilham.",
      table: { defaultValue: { summary: "lg" } },
    },
    fill: {
      control: "boolean",
      description:
        "Ocupa a altura do contêiner; a partir do breakpoint cada painel rola sozinho e o `sticky` é ignorado.",
      table: { defaultValue: { summary: "false" } },
    },
    className: { control: false, description: "Classes extras do contêiner." },
    classNames: { control: false, description: "Classes das partes: `main` e `aside`." },
    children: { control: false, description: "Conteúdo principal." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Duas colunas: conteúdo e uma lateral de largura configurável (padrão 20rem).

**Responsivo**
- A partir do breakpoint \`stackBelow\` (padrão \`lg\`, 1024px): lado a lado.
- Abaixo dele: empilham, com a lateral depois do conteúdo, e nenhum lado fica preso.
- \`asideWidth\` e \`asideSide\` ("start" põe a lateral antes só no visual) valem a partir do breakpoint.
- \`fill\` ocupa a altura do contêiner e cada painel rola sozinho a partir do breakpoint.

**Lado fixo**
- \`sticky="end"\` prende a lateral; \`sticky="start"\`, o conteúdo.
- \`stickyOffset\` define a distância do topo: número puro é token de espaçamento (\`"4"\`); valor CSS é usado como veio (\`"4rem"\`, \`"var(--header-h)"\`). Outro formato lança erro.
- Lado preso mais alto que a tela rola por dentro, para não ficar inalcançável. Só então ele para o Tab (para rolar pelas setas); o conteúdo preso vira uma região com nome (\`mainLabel\`, padrão "Conteúdo principal"). Empilhado ou cabendo na tela, não para o Tab.

**Quando usar**
- Detalhe de um recurso com resumo ao lado (pedido, cliente, fatura).
- Resultados com filtros sempre à vista.

**Quando não usar**
- Para colunas iguais: use a \`Row\` com \`Col\`.
- Para lista e detalhe navegáveis: use páginas separadas.`,
      },
    },
  },
});

export const Playground = meta.story();

export const SemLadoFixo = meta.story({ name: "Sem lado fixo", args: { sticky: undefined } });

export const FiltrosFixos = meta.story({
  name: "Filtros fixos ao lado dos resultados",
  args: { asideLabel: "Filtros", aside: <Filters /> },
});

export const ConteudoFixo = meta.story({
  name: "Conteúdo fixo (start)",
  args: {
    sticky: "start",
    children: <InvoicePreview />,
    aside: <InvoiceHistory />,
    asideLabel: "Histórico da fatura",
  },
  parameters: {
    docs: {
      description: {
        story:
          "A fatura (conteúdo) fica presa enquanto o histórico ao lado rola com a página. A partir de 1024px; abaixo disso, empilham e nada fica preso.",
      },
    },
  },
});

export const DistanciaEmCss = meta.story({
  name: "Distância em valor CSS",
  args: { stickyOffset: "6rem" },
});

export const LateralMaisAltaQueATela = meta.story({
  name: "Lateral mais alta que a tela",
  args: {
    asideLabel: "Filtros",
    aside: (
      <div className="flex flex-col gap-4">
        <Filters />
        <Filters />
        <Filters />
      </div>
    ),
  },
  // O mesmo cartão "Filtros" três vezes só para a lateral passar da altura da
  // tela: as seções repetem o nome por causa do enchimento, não da peça.
  parameters: { a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } } },
});

export const Celular = meta.story({
  name: "Celular (empilhado)",
  globals: { viewport: { value: "celular", isRotated: false } },
});

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;

const rect = (element: HTMLElement) => element.getBoundingClientRect();

export const LateralAEsquerda = meta.story({
  name: "Lateral à esquerda",
  globals: desktop,
  args: {
    asideSide: "start",
    asideWidth: "18rem",
    sticky: undefined,
    asideLabel: "Filtros",
    aside: <Filters />,
    "data-testid": "divisao",
  },
  parameters: {
    docs: {
      description: {
        story:
          '`asideSide="start"` põe a lateral antes, com 18rem. No DOM o conteúdo continua primeiro (ordem de leitura e do Tab). Abaixo de `lg` empilha, conteúdo antes.',
      },
    },
  },
  // A lateral mede a largura pedida e fica à esquerda do conteúdo.
  play: async ({ canvas }) => {
    const aside = canvas.getByRole("complementary", { name: "Filtros" });
    const main = canvas.getByTestId("divisao").firstElementChild as HTMLElement;
    await expect(Math.round(rect(aside).width)).toBe(288);
    await expect(rect(aside).left).toBeLessThan(rect(main).left);
  },
});

const stackBelowMd = {
  docs: {
    description: {
      story:
        '`stackBelow="md"`: lado a lado a partir de 768px (`md`); abaixo disso empilha, conteúdo antes da lateral. Na aba Docs o viewport não vale: veja na story.',
    },
  },
};

export const EmpilhaNoMd = meta.story({
  name: "Empilha no md (celular)",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { stackBelow: "md", sticky: undefined, "data-testid": "divisao" },
  parameters: stackBelowMd,
  // Abaixo de `md` a lateral fica embaixo do conteúdo.
  play: async ({ canvas }) => {
    const aside = canvas.getByRole("complementary", { name: "Resumo do pedido" });
    const main = canvas.getByTestId("divisao").firstElementChild as HTMLElement;
    await expect(rect(aside).top).toBeGreaterThanOrEqual(rect(main).bottom);
  },
});

export const LadoALadoNoMd = meta.story({
  name: "Lado a lado a partir do md (tablet)",
  globals: { viewport: { value: "tablet", isRotated: false } },
  args: { stackBelow: "md", sticky: undefined, "data-testid": "divisao" },
  parameters: stackBelowMd,
  // Em 768px (`md`) já ficam lado a lado, com a lateral de 20rem.
  play: async ({ canvas }) => {
    const aside = canvas.getByRole("complementary", { name: "Resumo do pedido" });
    const main = canvas.getByTestId("divisao").firstElementChild as HTMLElement;
    await expect(rect(aside).left).toBeGreaterThanOrEqual(rect(main).right);
    await expect(Math.round(rect(aside).width)).toBe(320);
  },
});

export const PreencheERola = meta.story({
  name: "Preenche e rola",
  globals: desktop,
  args: {
    fill: true,
    sticky: undefined,
    asideLabel: "Histórico da fatura",
    children: <ItemList />,
    aside: <InvoiceHistory />,
    "data-testid": "divisao",
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          "`fill` ocupa a altura do contêiner (aqui, 400px). A partir de `lg` cada painel rola por conta própria: rolar a lateral não move o conteúdo. Abaixo de `lg` empilha e a página rola.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="h-[400px] p-4">
        <Story />
      </div>
    ),
  ],
  // Os dois painéis passam da altura e rolam sozinhos.
  play: async ({ canvas }) => {
    const aside = canvas.getByRole("complementary", { name: "Histórico da fatura" });
    const main = canvas.getByTestId("divisao").firstElementChild as HTMLElement;
    await expect(aside.scrollHeight).toBeGreaterThan(aside.clientHeight);
    await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
    aside.scrollTop = 120;
    await expect(aside.scrollTop).toBeGreaterThan(0);
    await expect(main.scrollTop).toBe(0);
  },
});

export const PreencheNoCelular = meta.story({
  name: "Preenche no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: PreencheERola.input.args,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          "`fill` abaixo do breakpoint (`lg`): empilha, e a divisão cresce com o conteúdo em vez de ficar presa na altura do contêiner (400px); quem rola é a página.",
      },
    },
  },
  decorators: [
    (Story) => (
      // O contêiner rola: entra no Tab, como o `main` do `AppShell`.
      <div
        data-testid="conteiner"
        tabIndex={0}
        className="h-[400px] overflow-y-auto p-4 focus-visible:focus-outline-inset"
      >
        <Story />
      </div>
    ),
  ],
  // Empilhada, a divisão passa da altura do contêiner: nada transborda dela.
  play: async ({ canvas }) => {
    const split = canvas.getByTestId("divisao");
    await expect(split.getBoundingClientRect().height).toBeGreaterThan(400);
    await expect(split.scrollHeight).toBeLessThanOrEqual(split.clientHeight + 1);
  },
});

const orders = [
  { id: "#1093", customer: "Mercado Boa Vista", total: 2846.3 },
  { id: "#1094", customer: "Padaria Central", total: 412.9 },
  { id: "#1095", customer: "Oficina Rocha", total: 1290 },
  { id: "#1096", customer: "Farmácia Vida", total: 780.5 },
];

export const ListaEDetalhe = meta.story({
  name: "Lista e detalhe",
  globals: desktop,
  args: {
    asideLabel: "Detalhe do pedido",
    asideWidth: "24rem",
    sticky: "end",
    "data-testid": "divisao",
    children: (
      <Card variant="plain" headingLevel={2} title="Pedidos">
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-4 py-4 text-body">
              <span>
                {order.id} <span className="text-muted-foreground">{order.customer}</span>
              </span>
              <span className="tabular-nums">{money(order.total)}</span>
            </li>
          ))}
        </ul>
      </Card>
    ),
    aside: <OrderSummary />,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Pedidos à esquerda e o detalhe do selecionado preso ao lado (`sticky="end"`, 24rem). A partir de `lg`; abaixo disso empilha.',
      },
    },
  },
  play: async ({ canvas }) => {
    const aside = canvas.getByRole("complementary", { name: "Detalhe do pedido" });
    await expect(Math.round(rect(aside).width)).toBe(384);
    await expect(getComputedStyle(aside).position).toBe("sticky");
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  globals: desktop,
  args: {
    asideSide: "start",
    asideWidth: "30%",
    sticky: undefined,
    className: "rounded-lg bg-muted/40 p-4",
    classNames: { main: "pl-4", aside: "rounded-md border border-border bg-card p-3" },
    asideLabel: "Filtros",
    aside: <Filters />,
    "data-testid": "divisao",
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` em `main` e `aside`, com a lateral à esquerda ocupando 30% da largura (valor CSS no lugar do token).",
      },
    },
  },
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("divisao");
    const aside = canvas.getByRole("complementary", { name: "Filtros" });
    await expect(rect(aside).width / rect(root).width).toBeCloseTo(0.3, 1);
  },
});

export const SplitLayoutComCabecalhoPreso = meta.story({
  name: "Com cabeçalho da página preso",
  globals: desktop,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          'Na `Page` com `stickyHeader`, a lateral presa (`sticky="end"`) para abaixo do cabeçalho preso em vez de deslizar por baixo dele. Dentro do `AppShell` quem rola é o `main`.',
      },
    },
  },
  // Sem `stickyOffset`: vale o padrão, que soma a altura do cabeçalho preso.
  args: { "data-testid": "divisao", stickyOffset: undefined },
  render: (args) => (
    <AppShell>
      <Page title="Pedido #4821" description="Mercado Boa Vista · entrega em 3 dias." stickyHeader>
        <SplitLayout {...args}>
          <div className="flex flex-col gap-6">
            <ItemList />
            <InvoiceHistory />
            <div aria-hidden className="h-96 rounded-lg bg-muted/40" />
          </div>
        </SplitLayout>
      </Page>
    </AppShell>
  ),
  // Rolada a página, a lateral para abaixo da base do cabeçalho preso.
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    const aside = canvas.getByRole("complementary", { name: "Resumo do pedido" });
    const header = main.querySelector("[data-slot='page-header']") as HTMLElement;
    main.scrollTop = 600;
    await waitFor(() => expect(main.scrollTop).toBeGreaterThan(0));
    await waitFor(() => expect(rect(aside).top).toBeGreaterThanOrEqual(rect(header).bottom));
  },
});
