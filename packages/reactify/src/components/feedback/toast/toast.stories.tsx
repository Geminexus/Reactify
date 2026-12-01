import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../../actions/button/button";
import { toast, Toaster } from "./toast";

const meta = {
  title: "Feedback/Toast",
  component: Toaster,
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster position="bottom-right" />
      </>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: `Notificação passageira de algo que acabou de acontecer.

**Quando usar**
- Confirmar uma ação ("Agente salvo") ou avisar uma falha que não bloqueia a tela.

**Quando não usar**
- Aviso que precisa continuar visível: use \`Alert\`.
- Decisão que exige resposta: use \`confirm()\`.`,
      },
    },
  },
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success("Agente salvo")}>Sucesso</Button>
      <Button
        onClick={() =>
          toast.error("Não deu para salvar o agente", {
            description: "A conexão caiu. Tente de novo.",
          })
        }
      >
        Erro
      </Button>
      <Button onClick={() => toast.warning("Custo perto do limite")}>Aviso</Button>
      <Button onClick={() => toast.info("Execução agendada para as 18h")}>Informação</Button>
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
  render: Playground.render,
};
