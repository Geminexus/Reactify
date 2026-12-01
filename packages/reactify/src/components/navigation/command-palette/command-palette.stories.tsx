import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { BotIcon, FilePlusIcon, PlayIcon, SettingsIcon } from "lucide-react";
import { fn } from "storybook/test";

import { Button } from "../../actions/button/button";
import { CommandPalette } from "./command-palette";

const meta = {
  title: "Navegação/CommandPalette",
  component: CommandPalette,
  args: {
    open: false,
    onOpenChange: fn(),
    groups: [
      {
        label: "Agentes",
        items: [
          { id: "run", label: "Executar agente", icon: <PlayIcon />, onSelect: fn() },
          { id: "new", label: "Criar agente", icon: <BotIcon />, onSelect: fn() },
        ],
      },
      {
        label: "Arquivos",
        items: [{ id: "upload", label: "Enviar arquivo", icon: <FilePlusIcon />, onSelect: fn() }],
      },
      {
        label: "Conta",
        items: [
          { id: "settings", label: "Abrir configurações", icon: <SettingsIcon />, onSelect: fn() },
        ],
      },
    ],
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
    groups: {
      control: "object",
      description: "Grupos de ações (`ActionConfig`); `show: false` oculta.",
    },
    placeholder: {
      control: "text",
      table: { defaultValue: { summary: "Buscar ação…" } },
      description: "Texto do campo de busca.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Busca e executa ações de qualquer ponto. Ctrl+K / ⌘K abre e fecha.

**Quando usar**
- Muitas ações espalhadas pelo app que a pessoa conhece pelo nome.

**Quando não usar**
- Para poucas ações de um item: use \`ActionMenu\`.`,
      },
    },
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

function PlaygroundRender(args: React.ComponentProps<typeof CommandPalette>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outlined" color="neutral" onClick={() => setOpen(true)}>
        Abrir paleta (Ctrl+K)
      </Button>
      <CommandPalette {...args} open={open} onOpenChange={setOpen} />
    </>
  );
}

export const Playground: Story = {
  render: (args) => <PlaygroundRender {...args} />,
};

export const Vazio: Story = {
  render: (args) => <CommandPalette {...args} open groups={[]} />,
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => <CommandPalette {...args} open />,
};
