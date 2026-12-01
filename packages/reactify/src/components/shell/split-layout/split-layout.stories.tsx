import type { Meta, StoryObj } from "@storybook/react-vite";

import { SplitLayout } from "./split-layout";
import { Section } from "../section/section";

const paragraphs = Array.from({ length: 8 }, (_, index) => (
  <p key={index} className="max-w-[70ch] text-body">
    Etapa {index + 1}: o agente lê os extratos, cruza com os lançamentos e registra as divergências
    encontradas para a revisão da controladoria.
  </p>
));

const meta = {
  title: "Cascas/SplitLayout",
  component: SplitLayout,
  args: {
    asideLabel: "Detalhes da execução",
    asideSticky: true,
    children: (
      <Section title="Linha do tempo">
        <div className="flex flex-col gap-4">{paragraphs}</div>
      </Section>
    ),
    aside: (
      <Section variant="card" title="Detalhes" headingLevel={3}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
          <dt className="text-muted-foreground">Agente</dt>
          <dd>Conferente</dd>
          <dt className="text-muted-foreground">Duração</dt>
          <dd className="tabular-nums">3 min 05 s</dd>
          <dt className="text-muted-foreground">Custo</dt>
          <dd className="tabular-nums">US$ 0,2475</dd>
        </dl>
      </Section>
    ),
  },
  argTypes: {
    aside: { control: false, description: "Coluna lateral (detalhes, metadados)." },
    asideLabel: { control: "text", description: "Nome acessível da lateral." },
    asideSticky: {
      control: "boolean",
      description: "A lateral fica à vista ao rolar (a partir de `lg`).",
      table: { defaultValue: { summary: "false" } },
    },
    children: { control: false, description: "Conteúdo principal." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Duas colunas: conteúdo e uma lateral de 20rem, que pode ficar presa ao rolar. Abaixo de \`lg\`, empilham.

**Quando usar**
- Detalhe de um recurso com resumo ao lado (execução, agente, arquivo).

**Quando não usar**
- Para colunas iguais: use o \`Grid\`.
- Para lista e detalhe navegáveis: use páginas separadas.`,
      },
    },
  },
} satisfies Meta<typeof SplitLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SemLateralPresa: Story = { name: "Sem lateral presa", args: { asideSticky: false } };

export const Celular: Story = { globals: { viewport: { value: "celular", isRotated: false } } };
