import { expect } from "storybook/test";

import { Button } from "../../actions/button/button";
import { KitDefaults } from "../../../lib/kit-defaults";
import { Stack } from "./stack";
import preview from "../../../../../../apps/docs/.storybook/preview";

function Block({ children }: { children: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground">
      {children}
    </div>
  );
}

const meta = preview.meta({
  title: "Cascas/Stack",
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
        component: `Espaçamento por variantes da escala: \`Stack\` empilha ou enfileira.

**Responsividade**
- \`Stack\` muda de direção por corte: \`direction={{ base: "vertical", md: "horizontal" }}\` é pilha abaixo de 768px (\`md\`) e fileira a partir dele. A fileira (\`horizontal\`) quebra linha quando não cabe.

**Quando usar**
- Para espaço entre blocos sem classe solta: grupos apertados (\`xs\`, \`sm\`), separação generosa (\`lg\`, \`xl\`).

**Quando não usar**
- Para colunas de largura definida (métricas e cartões lado a lado): use a \`Row\` com \`Col\`.
- Para conteúdo com lateral: use o \`SplitLayout\`.
- Para lista de registros: use a \`List\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const Fileira = meta.story({
  name: "Fileira",
  args: { direction: "horizontal", gap: "sm" },
});

const responsiveDirection = { base: "vertical", md: "horizontal" } as const;

const responsiveParameters = {
  docs: {
    description: {
      story:
        '`direction={{ base: "vertical", md: "horizontal" }}`: pilha abaixo de 768px (`md`) e fileira a partir dele. Na aba Docs o viewport não vale: veja na story.',
    },
  },
};

export const Responsivo = meta.story({
  name: "Responsivo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: responsiveParameters,
  args: { direction: responsiveDirection, "data-testid": "pilha" },
  // Abaixo de `md` a pilha segue em coluna.
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("pilha")).flexDirection).toBe("column");
  },
});

export const ResponsivoMd = meta.story({
  name: "Responsivo a partir do md",
  globals: { viewport: { value: "tablet", isRotated: false } },
  parameters: responsiveParameters,
  args: { direction: responsiveDirection, "data-testid": "pilha" },
  // A partir de `md` (768px) vira fileira.
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("pilha")).flexDirection).toBe("row");
  },
});

export const SemBaseNoCelular = meta.story({
  name: "Sem base no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          '`direction={{ md: "horizontal" }}`, sem `base`: abaixo de 768px (`md`) vale o padrão, `vertical` (pilha); a partir dele, fileira.',
      },
    },
  },
  args: { direction: { md: "horizontal" }, "data-testid": "pilha" },
  // Sem `base`, abaixo de `md` vale o padrão: coluna.
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("pilha")).flexDirection).toBe("column");
  },
});

export const PadraoDeEspaco = meta.story({
  name: "Espaço por padrão",
  parameters: {
    docs: {
      description: {
        story: '`KitDefaults` com `Stack: { gap: "xl" }` dá 40px entre os filhos sem a prop.',
      },
    },
  },
  render: () => (
    <KitDefaults value={{ Stack: { gap: "xl" } }}>
      <Stack data-testid="pilha">
        <Block>Dados do cliente</Block>
        <Block>Endereços</Block>
      </Stack>
    </KitDefaults>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("pilha")).rowGap).toBe("40px");
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  parameters: {
    docs: {
      description: {
        story:
          "Rodapé de fatura: totais à esquerda e ações à direita. Pilha no celular, fileira a partir de `md`, com `className` na raiz.",
      },
    },
  },
  render: () => (
    <Stack
      direction={responsiveDirection}
      justify="between"
      align="center"
      gap="lg"
      className="border-t border-border pt-4"
    >
      <Stack gap="xs">
        <span className="text-ui text-muted-foreground">Subtotal: R$ 1.200,00</span>
        <span className="text-ui font-semibold text-foreground">Total da fatura: R$ 1.320,00</span>
      </Stack>
      <Stack direction="horizontal" gap="sm">
        <Button variant="outlined">Baixar PDF</Button>
        <Button>Enviar ao cliente</Button>
      </Stack>
    </Stack>
  ),
});
