import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PencilIcon } from "lucide-react";

import { Section } from "./section";

const meta = {
  title: "Cascas/Section",
  component: Section,
  args: {
    title: "Capacidades",
    description: "O que o agente pode fazer além de conversar.",
    variant: "plain",
    actions: [{ id: "edit", label: "Editar capacidades", icon: <PencilIcon />, onSelect: fn() }],
    children: (
      <ul className="flex flex-col gap-1 text-body">
        <li>Buscar na central de ajuda</li>
        <li>Abrir chamado no suporte</li>
      </ul>
    ),
  },
  argTypes: {
    title: { control: "text", description: "Título da seção." },
    description: { control: "text", description: "Uma frase sobre a seção." },
    actions: { control: "object", description: "Ações alinhadas ao título." },
    variant: {
      control: "inline-radio",
      options: ["plain", "card"],
      description: "`plain` separa por fio; `card` é o quadro.",
      table: { defaultValue: { summary: "plain" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3],
      description: "Nível do título.",
      table: { defaultValue: { summary: "2" } },
    },
    children: { control: false, description: "Conteúdo." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Bloco com título dentro de uma página; \`card\` é o quadro com fio.

**Quando usar**
- \`plain\` para dividir uma página longa em blocos.
- \`card\` para agrupar um resumo ou um formulário na lateral.

**Quando não usar**
- \`card\` dentro de \`card\`: cartão aninhado confunde a hierarquia.
- Como estrutura de página inteira feita de cartões iguais: use lista ou tabela.`,
      },
    },
  },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Quadro: Story = { name: "Quadro", args: { variant: "card" } };

export const Empilhadas: Story = {
  name: "Seções empilhadas",
  render: () => (
    <div className="flex max-w-2xl flex-col gap-5">
      <Section title="Instruções">
        <p className="text-body">Responda em português, com frases curtas.</p>
      </Section>
      <Section title="Modelo">
        <p className="text-body">Modelo rápido, temperatura baixa.</p>
      </Section>
    </div>
  ),
};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    title:
      "Capacidades de integração com os sistemas financeiros das filiais da região Centro-Oeste",
    variant: "card",
  },
  render: (args) => (
    <div className="w-80">
      <Section {...args} />
    </div>
  ),
};
