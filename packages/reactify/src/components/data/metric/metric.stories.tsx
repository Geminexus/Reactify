import type { Meta, StoryObj } from "@storybook/react-vite";

import { Metric } from "./metric";

const meta = {
  title: "Dados/Metric",
  component: Metric,
  args: {
    label: "Custo no mês",
    value: 18.4275,
    format: "currency",
    delta: { value: -2.1052, label: "vs. mês anterior", goodWhen: "down" },
  },
  argTypes: {
    label: { control: "text", description: "O que o número mede." },
    value: { control: "number", description: "Valor; ausente aparece como “—”." },
    format: {
      control: "inline-radio",
      options: ["integer", "currency", "duration", "tokens"],
      description: "Mesmos formatos da coluna `number` da `DataTable` (duração em ms).",
    },
    delta: {
      control: "object",
      description:
        "Variação no período: `value` na mesma unidade, `label` do período e `goodWhen` (`up`/`down`) para o tom.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Um número com nome, em algarismos tabulares, com a variação opcional.

**Quando usar**
- Resumo de uma área: execuções no período, custo, tokens, duração média.
- Em fileira (\`Grid\`), para comparar números lado a lado.

**Quando não usar**
- Para série no tempo: use um gráfico.
- Para número dentro de uma tabela: use a coluna \`number\` da \`DataTable\`.
- Sem dado real: não invente métrica para encher a tela.`,
      },
    },
  },
} satisfies Meta<typeof Metric>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Fileira: Story = {
  name: "Fileira de métricas",
  parameters: {
    docs: {
      description: {
        story: "Custo e duração melhoram para baixo; execuções concluídas, para cima.",
      },
    },
  },
  render: () => (
    <div className="grid w-[48rem] max-w-full grid-cols-2 gap-6 border-y border-border py-4 sm:grid-cols-4">
      <Metric
        label="Execuções"
        value={1284}
        format="integer"
        delta={{ value: 96, label: "vs. semana anterior", goodWhen: "up" }}
      />
      <Metric
        label="Custo"
        value={18.4275}
        format="currency"
        delta={{ value: 2.1052, label: "vs. semana anterior", goodWhen: "down" }}
      />
      <Metric label="Tokens" value={1_482_310} format="tokens" />
      <Metric label="Duração média" value={65_000} format="duration" delta={{ value: 0 }} />
    </div>
  ),
};

export const SemValor: Story = {
  name: "Sem valor",
  args: { label: "Custo no mês", value: null, delta: undefined },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  render: Fileira.render,
};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    label: "Custo total das execuções de automações agendadas no período",
    delta: {
      value: -2.1052,
      label: "em relação ao mesmo período do mês anterior",
      goodWhen: "down",
    },
  },
  render: (args) => (
    <div className="w-56 border border-dashed border-border p-3">
      <Metric {...args} />
    </div>
  ),
};
