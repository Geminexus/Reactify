import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../../actions/button/button";
import { Card, type CardVariant } from "./card";

const variants: CardVariant[] = ["outlined", "flat", "tonal"];

const summary = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
    <dt className="text-muted-foreground">Agente</dt>
    <dd>Conferente</dd>
    <dt className="text-muted-foreground">Duração</dt>
    <dd className="tabular-nums">3 min 05 s</dd>
    <dt className="text-muted-foreground">Custo</dt>
    <dd className="tabular-nums">US$ 0,2475</dd>
  </dl>
);

const actions = (
  <>
    <Button variant="text">Ver execução</Button>
    <Button variant="flat" color="primary">
      Rodar de novo
    </Button>
  </>
);

const meta = {
  title: "Conteúdo/Card",
  component: Card,
  args: {
    variant: "outlined",
    density: "default",
    title: "Conciliação de março",
    subtitle: "Última execução há 2 horas",
    children: summary,
    actions,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: variants,
      description:
        "Superfície: `outlined` é a folha com fio; `flat`, a folha sem fio; `tonal`, o papel batido.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Espaçamento interno (escala de bloco).",
      table: { defaultValue: { summary: "default" } },
    },
    title: { control: "text", description: "Título do cartão." },
    subtitle: { control: "text", description: "Linha de apoio sob o título." },
    actions: { control: false, description: "Ações no rodapé, alinhadas ao fim." },
    children: { control: false, description: "Conteúdo." },
    className: { control: false, description: "Composição (a `Section` assenta com sombra)." },
  },
  parameters: {
    docs: {
      description: {
        component: `Superfície de quadro, com áreas de título, conteúdo e ações.

**Quando usar**
- Resumo de um recurso, grupo de campos, bloco de detalhe ao lado do conteúdo.

**Quando não usar**
- Para uma seção da página com título e ações no cabeçalho: use a \`Section\` (com \`variant="card"\`, ela desenha este cartão).
- Para item de lista clicável: use a \`List\`.
- Cartão dentro de cartão: separe por fio ou espaço.`,
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="w-96 max-w-full">
      <Card {...args} />
    </div>
  ),
};

export const Variantes: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {variants.map((variant) => (
        <Card key={variant} {...args} variant={variant} title={variant} />
      ))}
    </div>
  ),
};

export const Densidades: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <Card key={density} {...args} density={density} title={density} />
      ))}
    </div>
  ),
};

export const SoConteudo: Story = {
  name: "Só conteúdo",
  parameters: {
    docs: { description: { story: "Sem título nem ações, o cartão é só a superfície." } },
  },
  args: { title: undefined, subtitle: undefined, actions: undefined },
  render: (args) => (
    <div className="w-96 max-w-full">
      <Card {...args} />
    </div>
  ),
};
