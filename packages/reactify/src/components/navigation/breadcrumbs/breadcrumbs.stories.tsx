import type { Meta, StoryObj } from "@storybook/react-vite";

import { Breadcrumbs } from "./breadcrumbs";

const longTrail = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Reforma e ampliação da loja do centro histórico", href: "#projetos/12" },
  { label: "Documentos", href: "#projetos/12/documentos" },
  { label: "Contratos com fornecedores", href: "#projetos/12/documentos/contratos" },
  { label: "Contrato de fornecimento de mobiliário sob medida com cláusula de reajuste anual" },
];

const meta = {
  title: "Navegação/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Clientes", href: "#clientes" },
      { label: "Mercado Central", href: "#clientes/1" },
      { label: "Pedido PED-1042" },
    ],
  },
  argTypes: {
    items: {
      control: "object",
      description: "Itens com `label` e `href` pronto; o último é a página atual.",
    },
  },
  parameters: {
    // A trilha fica no topo da página, na largura do conteúdo: o quadro
    // centralizado encolheria até o texto inteiro da página atual.
    layout: "padded",
    docs: {
      description: {
        component: `Trilha até a página atual, a partir de links prontos.

**Responsividade**
- A trilha quebra linha quando não cabe; nenhum item some.
- Cada item com link corta em 192px, com reticências; a página atual não tem teto e só corta quando não cabe na linha. A linha é a largura do contêiner: num pai que encolhe até o conteúdo (flex sem largura definida), dê largura à trilha (\`w-full\`). O nome inteiro abre num tooltip no mouse e no foco.
- Abaixo de 640px de tela (\`sm\`), 6px entre item e separador; a partir de 640px, 8px.

**Quando usar**
- Hierarquia de dois ou mais níveis (cliente, pedido; projeto, documento).

**Quando não usar**
- Em página de primeiro nível: não há para onde voltar.`,
      },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    items: [
      { label: "Fornecedores", href: "#fornecedores" },
      {
        label: "Distribuidora de notas fiscais eletrônicas de fornecedores internacionais",
        href: "#a",
      },
      { label: "Fatura de segunda-feira com revisão manual das divergências encontradas" },
    ],
  },
};

export const TrilhaLonga: Story = {
  name: "Trilha longa",
  parameters: {
    docs: {
      description: {
        story:
          "Seis níveis com nomes longos: cada link corta com reticências, a trilha quebra linha em vez de rolar e a página atual ocupa a própria linha, cortando só quando não cabe nela.",
      },
    },
  },
  args: { items: longTrail },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longTrail },
};
