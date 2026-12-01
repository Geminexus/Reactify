import type { Meta, StoryObj } from "@storybook/react-vite";

import { Progress } from "./progress";

const meta = {
  title: "Feedback/Progress",
  component: Progress,
  args: { label: "Importando arquivos", value: 40, showValue: true },
  argTypes: {
    label: { control: "text", description: "O que está andando; é o nome acessível." },
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "0 a 100; `null` é indeterminado.",
    },
    showValue: { control: "boolean", description: "Mostra a porcentagem." },
  },
  parameters: {
    docs: {
      description: {
        component: `Barra de progresso de uma tarefa longa.

**Quando usar**
- Importação, geração de relatório ou execução com porcentagem conhecida.

**Quando não usar**
- Carregar uma tela: use \`Skeleton\`.
- Ação curta de botão: use \`Button loading\`.`,
      },
    },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Exemplos: Story = {
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando arquivos" value={40} />
      <Progress label="Concluído" value={100} />
      <Progress label="Executando agente" value={null} />
    </div>
  ),
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Exemplos.render,
};
