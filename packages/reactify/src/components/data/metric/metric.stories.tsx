import { Metric } from "./metric";
import preview from "../../../../../../apps/docs/.storybook/preview";

const meta = preview.meta({
  title: "Dados/Metric",
  component: Metric,
  args: {
    label: "Receita no mês",
    value: 48_210.5,
    format: "currency",
    delta: { value: 3_150, label: "vs. mês anterior", goodWhen: "up" },
  },
  argTypes: {
    label: { control: "text", description: "O que o número mede." },
    value: { control: "number", description: "Valor; ausente aparece como “—”." },
    format: {
      control: "inline-radio",
      options: ["integer", "currency", "duration", "compact"],
      description:
        "Mesmos formatos da coluna `number` da `DataTable` (duração em ms; `compact` abrevia a partir de 10 mil), no `locale` e na `currency` do `KitProvider`.",
    },
    delta: {
      control: "object",
      description:
        "Variação no período: `value` na mesma unidade, `label` do período e `goodWhen` (`up`/`down`) para o tom.",
    },
    className: { control: false, description: "Classes extras na raiz da métrica." },
  },
  parameters: {
    docs: {
      description: {
        component: `Um número com nome, em algarismos tabulares, com a variação opcional.

**Quando usar**
- Resumo de uma área: pedidos no período, receita, visitas, tempo médio de atendimento.
- Em fileira (\`Row\` com \`Col\`), para comparar números lado a lado.

**Quando não usar**
- Para série no tempo: use um gráfico.
- Para número dentro de uma tabela: use a coluna \`number\` da \`DataTable\`.
- Sem dado real: não invente métrica para encher a tela.`,
      },
    },
  },
});

export const Playground = meta.story();

export const Fileira = meta.story({
  name: "Fileira de métricas",
  parameters: {
    docs: {
      description: {
        story:
          "Pedidos e receita melhoram para cima; o tempo de atendimento, para baixo. A moeda é a do `KitProvider` (real sem ela).",
      },
    },
  },
  render: () => (
    <div className="grid w-[48rem] max-w-full grid-cols-2 gap-6 border-y border-border py-4 sm:grid-cols-4">
      <Metric
        label="Pedidos"
        value={1284}
        format="integer"
        delta={{ value: 96, label: "vs. semana anterior", goodWhen: "up" }}
      />
      <Metric
        label="Receita"
        value={48_210.5}
        format="currency"
        delta={{ value: -1_250, label: "vs. semana anterior", goodWhen: "up" }}
      />
      <Metric label="Visitas" value={1_482_310} format="compact" />
      <Metric
        label="Tempo médio de atendimento"
        value={65_000}
        format="duration"
        delta={{ value: 0 }}
      />
    </div>
  ),
});

export const SemValor = meta.story({
  name: "Sem valor",
  args: { label: "Receita no mês", value: null, delta: undefined },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  render: Fileira.input.render,
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    label: "Receita total dos pedidos pagos com cartão parcelado no período",
    delta: {
      value: -1_250,
      label: "em relação ao mesmo período do mês anterior",
      goodWhen: "up",
    },
  },
  render: (args) => (
    <div className="w-56 border border-dashed border-border p-3">
      <Metric {...args} />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`label`, `value` e `trend`, listadas em `metricParts`), somadas às do kit: aqui o rótulo vira caixa alta, o número cresce e o selo da variação fica quadrado. A raiz (o `dl`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Metric`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    label: "Faturas emitidas no trimestre, todas as filiais",
    value: 1_284,
    format: "integer",
    delta: { value: 96, label: "vs. trimestre anterior", goodWhen: "up" },
    className: "w-72 rounded-lg border border-border p-4",
    classNames: {
      label: "font-semibold tracking-wide uppercase",
      value: "text-3xl",
      trend: "rounded-sm",
    },
  },
});
