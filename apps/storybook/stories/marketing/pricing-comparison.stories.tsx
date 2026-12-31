import { expect, fn, within } from "storybook/test";

import {
  PricingComparison,
  type PricingComparisonGroup,
  type PricingComparisonPlan,
} from "@geminexus/reactify/components/marketing/pricing-comparison/pricing-comparison";
import preview from "../../.storybook/preview";

const plans: PricingComparisonPlan[] = [
  {
    id: "essencial",
    name: "Essencial",
    price: 49,
    period: "/mês",
    description: "Para quem está abrindo a primeira loja.",
  },
  {
    id: "profissional",
    name: "Profissional",
    price: 129,
    period: "/mês",
    description: "Para a loja que cresce e precisa de controle.",
    featured: true,
  },
  {
    id: "rede",
    name: "Rede",
    price: 349,
    period: "/mês",
    description: "Para redes com várias lojas e depósitos.",
  },
];

const groups: PricingComparisonGroup[] = [
  {
    label: "Pedidos e estoque",
    features: [
      { label: "Lojas", values: { essencial: "1", profissional: "3", rede: "Ilimitadas" } },
      {
        label: "Estoque por depósito",
        hint: "Cada depósito tem o próprio saldo.",
        values: { essencial: false, profissional: true, rede: true },
      },
    ],
  },
  {
    label: "Financeiro",
    features: [
      {
        label: "Conciliação de faturas",
        values: { essencial: false, profissional: true, rede: true },
      },
      {
        label: "Relatórios por e-mail",
        values: { profissional: "Semanal", rede: "Diário" },
      },
    ],
  },
];

const meta = preview.meta({
  title: "Apresentação/PricingComparison",
  component: PricingComparison,
  args: {
    label: "Comparação dos planos",
    plans,
    groups,
    stickyHeader: true,
    onPlanChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O nome da tabela para o leitor de tela." },
    plans: { control: "object", description: "Os planos, na ordem das colunas." },
    features: { control: "object", description: "Os recursos sem grupo, antes dos `groups`." },
    groups: { control: "object", description: "Os recursos em grupos com título." },
    plan: { control: "text", description: "O plano à vista quando só um cabe (controlado)." },
    defaultPlan: {
      control: "text",
      description: "O plano à vista no início. Padrão: o em destaque, senão o primeiro.",
    },
    onPlanChange: { description: "Chamado quando a pessoa troca o plano à vista." },
    stickyHeader: {
      control: "boolean",
      description: "Prende o cabeçalho dos planos no topo ao rolar.",
      table: { defaultValue: { summary: "true" } },
    },
    classNames: { control: false, description: "Classes por parte (`pricingComparisonParts`)." },
    slots: { control: false, description: "Conteúdo das partes `plan` e `cell`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A comparação dos planos linha a linha: planos nas colunas, recursos nas linhas, com sim e não, valor em texto e explicação por recurso.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table", { name: "Comparação dos planos" });
    // Com largura para todas as colunas, os três planos estão à vista.
    for (const name of [/Essencial/, /Profissional/, /Rede/]) {
      await expect(within(table).getByRole("columnheader", { name })).toBeVisible();
    }
    // O sim e o não vão em texto, além do ícone.
    const row = within(table).getByRole("rowheader", { name: /Conciliação de faturas/ });
    await expect(within(row.closest("tr")!).getAllByText("Incluído")).toHaveLength(2);
  },
});

export const UmPlanoPorVez = meta.story({
  name: "Um plano por vez",
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 768px de contêiner, só o plano escolhido aparece, e o seletor troca de plano.",
      },
    },
  },
  render: (args) => (
    <div className="w-[22rem] max-w-full">
      <PricingComparison {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    const table = canvas.getByRole("table", { name: "Comparação dos planos" });
    // Começa no plano em destaque; os outros saem da tela.
    await expect(within(table).getByRole("columnheader", { name: /Profissional/ })).toBeVisible();
    await expect(within(table).queryByRole("columnheader", { name: /Rede/ })).toBeNull();
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Plano" })).getByRole("button", { name: "Rede" }),
    );
    await expect(args.onPlanChange).toHaveBeenCalledTimes(1);
    await expect(args.onPlanChange).toHaveBeenCalledWith("rede");
    await expect(within(table).getByRole("columnheader", { name: /Rede/ })).toBeVisible();
    await expect(within(table).getByText("Diário")).toBeVisible();
  },
});

export const Customizado = meta.story({
  args: {
    classNames: { plan: "bg-muted", group: "text-primary" },
  },
});
