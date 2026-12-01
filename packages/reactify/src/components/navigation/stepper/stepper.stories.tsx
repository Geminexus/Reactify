import type { Meta, StoryObj } from "@storybook/react-vite";

import { Stepper } from "./stepper";

const steps = [
  { id: "model", label: "Modelo", description: "Escolha o modelo e a autonomia." },
  { id: "tools", label: "Capacidades", description: "O que o agente pode fazer." },
  { id: "review", label: "Revisão", description: "Confira antes de criar." },
];

const meta = {
  title: "Navegação/Stepper",
  component: Stepper,
  args: { steps, current: "tools", label: "Etapas da criação do agente" },
  argTypes: {
    steps: { control: "object", description: "Etapas: `id`, `label`, `description?`." },
    current: {
      control: "inline-radio",
      options: steps.map((step) => step.id),
      description: "`id` da etapa em andamento.",
    },
    label: {
      control: "text",
      description: "Nome acessível da lista.",
      table: { defaultValue: { summary: "Etapas" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Mostra em que etapa de um fluxo a pessoa está.

**Quando usar**
- Criação guiada com ordem fixa (agente, automação).

**Quando não usar**
- Para seções que se alternam livremente: use \`Tabs\`.`,
      },
    },
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Concluido: Story = { name: "Última etapa", args: { current: "review" } };

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
};
