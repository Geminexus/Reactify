import type { Meta, StoryObj } from "@storybook/react-vite";

import { Grid, Stack } from "./stack";

function Block({ children }: { children: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground">
      {children}
    </div>
  );
}

const meta = {
  title: "Cascas/Stack e Grid",
  component: Stack,
  args: {
    direction: "vertical",
    gap: "md",
    align: "stretch",
    justify: "start",
    children: (
      <>
        <Block>Dados do cliente</Block>
        <Block>Endereços</Block>
        <Block>Contatos</Block>
      </>
    ),
  },
  argTypes: {
    direction: {
      control: "inline-radio",
      options: ["vertical", "horizontal"],
      description: "Pilha ou fileira (que quebra linha).",
      table: { defaultValue: { summary: "vertical" } },
    },
    gap: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg", "xl"],
      description: "Espaço da escala do kit.",
      table: { defaultValue: { summary: "md" } },
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end", "stretch"],
      description: "Alinhamento no eixo cruzado.",
      table: { defaultValue: { summary: "stretch" } },
    },
    justify: {
      control: "inline-radio",
      options: ["start", "between", "end"],
      description: "Distribuição no eixo principal.",
      table: { defaultValue: { summary: "start" } },
    },
    children: { control: false, description: "Itens." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Espaçamento por variantes da escala: \`Stack\` empilha ou enfileira; \`Grid\` faz colunas iguais que viram uma no celular.

**Responsividade**
- \`Stack\` não muda por tela; a fileira (\`horizontal\`) quebra linha quando não cabe.
- \`Grid\` tem uma coluna abaixo de 640px (\`sm\`). Com \`columns={2}\`, duas a partir de 640px. Com \`3\` ou \`4\`, duas a partir de 640px e todas a partir de 1024px (\`lg\`).

**Quando usar**
- Para espaço entre blocos sem classe solta: grupos apertados (\`xs\`, \`sm\`), separação generosa (\`lg\`, \`xl\`).
- \`Grid\` para métricas e cartões lado a lado.

**Quando não usar**
- Para conteúdo com lateral: use o \`SplitLayout\`.
- Para lista de registros: use a \`List\`.`,
      },
    },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Fileira: Story = { name: "Fileira", args: { direction: "horizontal", gap: "sm" } };

export const Grade: Story = {
  name: "Grade",
  parameters: {
    docs: {
      description: {
        story: "Quatro colunas a partir de 1024px, duas de 640px a 1023px, uma abaixo de 640px.",
      },
    },
  },
  render: () => (
    <Grid columns={4} gap="md">
      {["Pedidos", "Faturamento", "Ticket médio", "Prazo de entrega"].map((label) => (
        <Block key={label}>{label}</Block>
      ))}
    </Grid>
  ),
};

export const GradeCelular: Story = {
  name: "Grade no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: Grade.render,
};
