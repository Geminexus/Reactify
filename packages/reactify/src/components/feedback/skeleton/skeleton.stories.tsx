import type { Meta, StoryObj } from "@storybook/react-vite";

import { Skeleton } from "./skeleton";

const meta = {
  title: "Feedback/Skeleton",
  component: Skeleton,
  args: { className: "h-6 w-64" },
  argTypes: { className: { control: "text", description: "Tamanho do bloco (largura e altura)." } },
  parameters: {
    docs: {
      description: {
        component: `Bloco no lugar do conteúdo que carrega.

**Quando usar**
- Quando se conhece a forma do conteúdo (lista, cartão): o esqueleto copia essa forma.

**Quando não usar**
- Para ação em andamento: use \`Button loading\`.
- Para tarefa longa com porcentagem: use \`Progress\`.`,
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Lista: Story = {
  render: () => (
    <div
      role="status"
      aria-label="Carregando execuções"
      className="flex w-full max-w-md flex-col gap-3"
    >
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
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
  render: Lista.render,
};
