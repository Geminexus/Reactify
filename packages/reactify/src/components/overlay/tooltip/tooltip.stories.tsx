import type { Meta, StoryObj } from "@storybook/react-vite";
import { DownloadIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Tooltip } from "./tooltip";

const meta = {
  title: "Overlay/Tooltip",
  component: Tooltip,
  args: { content: "Baixar os arquivos da execução", side: "top", children: <span /> },
  argTypes: {
    content: { control: "text", description: "Texto curto da dica." },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "top" } },
      description: "Lado preferido; inverte se faltar espaço.",
    },
    children: { control: false, description: "O elemento interativo que ancora a dica." },
  },
  parameters: {
    docs: {
      description: {
        component: `Dica ao passar o mouse ou focar com o teclado.

**Quando usar**
- Explicar um botão só de ícone ou o motivo de uma ação desabilitada.

**Quando não usar**
- Para informação essencial: no celular não há hover, então ela precisa estar visível.`,
      },
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="p-12">
      <Tooltip {...args}>
        <Button variant="text" color="neutral" size="icon" aria-label="Baixar arquivos">
          <DownloadIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
};

export const TextoLongo: Story = {
  name: "Textos longos",
  render: (args) => (
    <div className="p-12">
      <Tooltip
        {...args}
        content="Esta execução não gerou arquivos porque o agente terminou antes de produzir qualquer relatório."
      >
        <Button variant="outlined" color="neutral">
          Baixar arquivos
        </Button>
      </Tooltip>
    </div>
  ),
};
