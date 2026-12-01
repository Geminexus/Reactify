import type { Meta, StoryObj } from "@storybook/react-vite";

import { StatusBadge, type StatusTone } from "./status-badge";

const meta = {
  title: "Dados/StatusBadge",
  component: StatusBadge,
  args: { tone: "running", label: "Executando", stamp: true },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["neutral", "running", "waiting", "success", "danger", "muted"],
      description:
        "Tom do estado. `running` é o azul de andamento; `waiting`, a via amarela; `danger` nunca usa o vermelho da marca.",
    },
    label: { control: "text", description: "O estado em palavras; vem dos rótulos do contrato." },
    stamp: {
      control: "boolean",
      description: "Carimbo: caixa alta, fio em volta e peso maior, para o estado de um pedido.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Estado de uma execução, etapa ou recurso, com ícone e texto num tom chapado.

**Quando usar**
- \`stamp\` para o estado de um pedido: execução, aprovação, etapa de um fluxo (o "carimbo" do talão).
- Sem \`stamp\`, para um atributo discreto (ativo, rascunho, desativado).
- Na coluna \`status\` da \`DataTable\`, que já desenha o carimbo a partir de \`labels\` e \`tones\`.

**Quando não usar**
- Para contagem ou número: use o texto tabular ou a \`Metric\`.
- Para ação: o selo não é clicável; use um \`Button\`.
- Para aviso da página inteira: use o \`Alert\`.`,
      },
    },
  },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const tones: { tone: StatusTone; label: string }[] = [
  { tone: "neutral", label: "Na fila" },
  { tone: "running", label: "Executando" },
  { tone: "waiting", label: "Aguardando aprovação" },
  { tone: "success", label: "Concluído" },
  { tone: "danger", label: "Falhou" },
  { tone: "muted", label: "Cancelado" },
];

export const Tons: Story = {
  name: "Tons",
  parameters: {
    docs: {
      description: {
        story: "Cada tom com e sem carimbo; o ícone repete o estado sem depender da cor.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-[auto_auto] items-center gap-x-6 gap-y-3">
      {tones.map(({ tone, label }) => (
        <div key={tone} className="contents">
          <StatusBadge tone={tone} label={label} stamp />
          <StatusBadge tone={tone} label={label} />
        </div>
      ))}
    </div>
  ),
};

export const Carimbo: Story = {
  name: "Carimbo numa ordem de serviço",
  parameters: {
    // Com `centered`, o quadro encolhe ao conteúdo e a linha de largura total vaza
    // pelos dois lados no celular; `padded` dá à linha a largura do quadro. Sem
    // espaço para os dois lado a lado, o carimbo desce para baixo do pedido.
    layout: "padded",
    docs: { description: { story: "O carimbo ao lado do código curto do pedido." } },
  },
  render: () => (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-between gap-x-3 gap-y-2 border-y border-border py-3">
      <div className="flex min-w-0 flex-1 basis-24 flex-col">
        <span className="font-mono text-meta text-muted-foreground">EXE-7Q3K</span>
        <span className="truncate text-ui">Conferência de notas fiscais</span>
      </div>
      <StatusBadge tone="waiting" label="Aguardando aprovação" stamp className="shrink-0" />
    </div>
  ),
};

export const TextosLongos: Story = {
  name: "Textos longos",
  parameters: {
    docs: {
      description: {
        story: "Sem espaço, o rótulo quebra linha dentro da largura do contêiner; nunca é cortado.",
      },
    },
  },
  render: () => (
    <div className="w-40 border border-dashed border-border p-2">
      <StatusBadge tone="waiting" label="Aguardando aprovação do responsável financeiro" stamp />
    </div>
  ),
};
