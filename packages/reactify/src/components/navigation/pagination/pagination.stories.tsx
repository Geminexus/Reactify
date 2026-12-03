import { useState } from "react";
import { fn } from "storybook/test";

import { Pagination } from "./pagination";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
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
    className: { control: false, description: "Classes da raiz (o `nav`)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `prev`, `next`, `page`, `current`, `ellipsis` e `summary` (`paginationParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Troca de página com janela de números e reticências.

**Responsividade**
- Abaixo de 640px de tela (\`sm\`), a janela de números some: ficam as setas de anterior e próxima e o texto "Página X de Y" entre elas.
- A partir de 640px, aparecem os números da janela, com reticências nos saltos.

**Quando usar**
- Lista que o servidor entrega por página (pedidos, faturas, arquivos).

**Quando não usar**
- Feed que carrega mais ao rolar.`,
      },
    },
  },
});

function PlaygroundRender(args: React.ComponentProps<typeof Pagination>) {
  const [page, setPage] = useState(args.page);
  return <Pagination {...args} page={page} onPageChange={setPage} />;
}

export const Playground = meta.story({
  render: (args) => <PlaygroundRender {...args} />,
});

export const NoMeio = meta.story({
  name: "No meio de muitas páginas",
  args: { page: 10, pageCount: 40, onPageChange: fn() },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`prev`, `next`, `page`, `current`, `ellipsis` e `summary`, em `paginationParts`), somadas às do kit: aqui a página atual ganha fundo, as demais ficam arredondadas e as reticências, apagadas. Os números e as reticências só aparecem a partir de 640px (`sm`) e o `summary` só abaixo disso. A raiz (o `nav`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Pagination`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    page: 10,
    pageCount: 40,
    onPageChange: fn(),
    className: "rounded-md border border-border p-2",
    classNames: {
      current: "bg-muted font-semibold",
      page: "rounded-full",
      ellipsis: "opacity-50",
      summary: "font-medium",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { page: 3, pageCount: 12, onPageChange: fn() },
});
