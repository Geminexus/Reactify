import type { Meta, StoryObj } from "@storybook/react-vite";

import { Breadcrumbs } from "./breadcrumbs";

const meta = {
  title: "Navegação/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Agentes", href: "#agentes" },
      { label: "Triagem de chamados", href: "#agentes/1" },
      { label: "Execução 4821" },
    ],
  },
  argTypes: {
    items: {
      control: "object",
      description: "Itens com `label` e `href` pronto; o último é a página atual.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Trilha até a página atual, a partir de links prontos.

**Quando usar**
- Hierarquia de dois ou mais níveis (agente, execução).

**Quando não usar**
- Em página de primeiro nível: não há para onde voltar.`,
      },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    items: [
      { label: "Agentes", href: "#agentes" },
      {
        label: "Agente de conferência de notas fiscais eletrônicas de fornecedores internacionais",
        href: "#a",
      },
      { label: "Execução de segunda-feira com revisão manual das divergências encontradas" },
    ],
  },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  args: TextosLongos.args,
};
