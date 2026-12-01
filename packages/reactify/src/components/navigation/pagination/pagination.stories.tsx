import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";

import { Pagination } from "./pagination";

const meta = {
  title: "Navegação/Pagination",
  component: Pagination,
  args: { page: 1, pageCount: 12, onPageChange: fn() },
  argTypes: {
    page: { control: { type: "number", min: 1 }, description: "Página atual, a partir de 1." },
    pageCount: {
      control: { type: "number", min: 1 },
      description: "Total de páginas; com 1 não desenha.",
    },
    onPageChange: { action: "onPageChange" },
  },
  parameters: {
    docs: {
      description: {
        component: `Troca de página com janela de números e reticências.

**Quando usar**
- Lista que o servidor entrega por página (execuções, arquivos).

**Quando não usar**
- Feed que carrega mais ao rolar.`,
      },
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

function PlaygroundRender(args: React.ComponentProps<typeof Pagination>) {
  const [page, setPage] = useState(args.page);
  return <Pagination {...args} page={page} onPageChange={setPage} />;
}

export const Playground: Story = {
  render: (args) => <PlaygroundRender {...args} />,
};

export const NoMeio: Story = {
  name: "No meio de muitas páginas",
  args: { page: 10, pageCount: 40, onPageChange: fn() },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { page: 3, pageCount: 12, onPageChange: fn() },
};
