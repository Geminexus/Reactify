import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";

import { Button } from "../../actions/button/button";
import { Dialog } from "./dialog";

const meta = {
  title: "Overlay/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Compartilhar execução",
    description: "Quem tem o link vê o resultado, mas não edita o agente.",
    size: "md",
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
    title: { control: "text", description: "Título; é o nome acessível." },
    description: { control: "text", description: "Frase de apoio opcional." },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      table: { defaultValue: { summary: "md" } },
      description: "Largura máxima a partir de `sm`.",
    },
    footer: { control: false, description: "Ações do rodapé." },
    children: { control: false, description: "Corpo; rola quando passa da altura." },
    onAttemptClose: {
      control: false,
      description: "`false` cancela o fechamento; aceita promessa.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Diálogo modal com título, corpo que rola e rodapé. Em telas que também rodam no celular, prefira \`ResponsiveDialog\`.

**Quando usar**
- Interface só de desktop, ou quando o bottom-sheet não faz sentido.

**Quando não usar**
- Em fluxo que roda no celular: use \`ResponsiveDialog\`.`,
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Compartilhar execução
      </Button>
      <Dialog {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}

export const Playground: Story = {
  render: (args) => (
    <Demo
      {...args}
      footer={
        <Button variant="flat" color="primary">
          Copiar link
        </Button>
      }
    >
      <p className="text-body">A execução 4821 do agente Triagem de chamados terminou em 2 min.</p>
    </Demo>
  ),
};
