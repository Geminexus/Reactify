import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Popover } from "./popover";

const meta = {
  title: "Overlay/Popover",
  component: Popover,
  args: {
    title: "Filtrar execuções",
    description: "Mostra só o que combina com o período.",
    side: "bottom",
    align: "start",
    trigger: <span />,
  },
  argTypes: {
    title: { control: "text", description: "Título e nome acessível do painel." },
    description: { control: "text", description: "Frase de apoio opcional." },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "bottom" } },
      description: "Lado preferido.",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "start" } },
      description: "Alinhamento com o botão.",
    },
    trigger: { control: false, description: "Botão que abre o painel." },
    children: { control: false, description: "Conteúdo do painel." },
    open: { control: false, description: "Estado controlado opcional." },
    onOpenChange: { action: "onOpenChange" },
  },
  parameters: {
    docs: {
      description: {
        component: `Painel flutuante ancorado a um botão.

**Quando usar**
- Controles pequenos que não merecem uma página: filtros, ajustes rápidos.

**Quando não usar**
- Para só um texto de ajuda: use \`Tooltip\`.
- Para tarefa com várias etapas: use \`ResponsiveDialog\`.`,
      },
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="p-4">
      <Popover
        {...args}
        trigger={
          <Button variant="outlined" color="neutral">
            <FilterIcon aria-hidden />
            Filtrar
          </Button>
        }
      >
        <p className="text-body">Últimos 7 dias · 128 execuções</p>
      </Popover>
    </div>
  ),
};
