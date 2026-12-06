import { useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";

import { Pagination } from "@geminexus/reactify/components/navigation/pagination/pagination";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navegação/Pagination",
  component: Pagination,
  args: { page: 1, pageCount: 12, onPageChange: fn(), disabled: false, density: "default" },
  argTypes: {
    page: {
      control: { type: "number", min: 1 },
      description:
        "Página atual, a partir de 1 (controlado). Sem ela, a paginação guarda a página.",
    },
    defaultPage: {
      control: false,
      table: { defaultValue: { summary: "1" } },
      description: "Página inicial sem controlar.",
    },
    disabled: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        "Desabilita todos os botões (enquanto a página nova carrega); a atual segue marcada.",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      table: { defaultValue: { summary: "default" } },
      description:
        "Altura dos botões a partir de 640px: 32, 36 ou 40px. Abaixo, o alvo de toque fica em 44px.",
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg", "xl", "full"],
      description: "Raio dos botões, no lugar do raio padrão.",
    },
    pageCount: {
      control: { type: "number", min: 1 },
      description: "Total de páginas; com 1 não desenha.",
    },
    onPageChange: { action: "onPageChange" },
    layout: {
      control: "inline-radio",
      options: ["numbers", "arrows", "edges", "compact"],
      description:
        'O desenho: `numbers` (janela de números, padrão), `arrows`, `edges` ou `compact`. Aceita valor por breakpoint (`{ mobile: "edges" }`), trocado na hidratação.',
    },
    showEdges: {
      control: "boolean",
      description: "Só em `numbers`: primeira e última página nas pontas.",
    },
    siblings: {
      control: { type: "number", min: 0 },
      description: "Páginas de cada lado da atual na janela de `numbers` (padrão 1).",
    },
    boundaries: {
      control: { type: "number", min: 0 },
      description: "Páginas coladas em cada ponta da janela de `numbers` (padrão 1).",
    },
    className: { control: false, description: "Classes da raiz (o `nav`)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `first`, `prev`, `next`, `last`, `page`, `current`, `ellipsis` e `summary` (`paginationParts`). Ver a story Customizado.",
    },
    slots: {
      control: false,
      description:
        "Conteúdo do `summary` (nó ou função que recebe `{ page, pageCount }`). Ver a story Customizado.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Troca de página em quatro desenhos (`layout`): `numbers` (padrão), `arrows`, `edges` e `compact`.",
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

const variants = [
  { name: "numbers", args: { page: 5 } },
  { name: "numbers com showEdges", args: { page: 5, showEdges: true } },
  { name: "numbers, janela larga", args: { page: 20, pageCount: 40, siblings: 2, boundaries: 2 } },
  { name: "edges", args: { page: 5, layout: "edges" } },
  { name: "compact", args: { page: 5, layout: "compact" } },
  { name: "arrows", args: { page: 5, layout: "arrows" } },
] satisfies { name: string; args: Partial<React.ComponentProps<typeof Pagination>> }[];

export const Variantes = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-4">
      {variants.map((variant) => (
        <div key={variant.name} className="flex flex-col gap-1">
          <span className="font-mono text-meta text-muted-foreground">{variant.name}</span>
          <Pagination {...args} {...variant.args} aria-label={`Paginação ${variant.name}`} />
        </div>
      ))}
    </div>
  ),
});

export const JanelaLargaColunaEstreita = meta.story({
  name: "Janela larga numa coluna estreita",
  globals: { viewport: { value: "desktop", isRotated: false } },
  args: {
    siblings: 2,
    boundaries: 2,
    showEdges: true,
    page: 20,
    pageCount: 48,
    onPageChange: fn(),
  },
  decorators: [
    (Story) => (
      <div data-testid="coluna" className="max-w-sm rounded-lg border border-border p-3">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: "Numa coluna de 384px em tela larga, a janela que não cabe vira o resumo.",
      },
    },
  },
  // A janela segue a largura da peça: cai em anterior, "Página X de Y" e
  // próxima, com as setas na mesma linha e nada vazando da coluna.
  play: async ({ canvas }) => {
    const column = canvas.getByTestId("coluna");
    await waitFor(() => expect(canvas.getByText("Página 20 de 48")).toBeVisible());
    await expect(canvas.queryByRole("button", { name: "Página 19" })).toBeNull();
    const prev = canvas.getByRole("button", { name: "Página anterior" }).getBoundingClientRect();
    const next = canvas.getByRole("button", { name: "Próxima página" }).getBoundingClientRect();
    await expect(next.top).toBe(prev.top);
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
  },
});

export const PaginacaoCarregando = meta.story({
  name: "Paginação carregando",
  args: { page: undefined, defaultPage: 3, pageCount: 18, disabled: true, onPageChange: fn() },
  parameters: {
    docs: {
      description: {
        story:
          "`disabled` enquanto a página nova carrega: nenhum botão responde, e a página atual segue marcada e anunciada. Sem `page`, a paginação guarda a página sozinha (`defaultPage`).",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const button of canvas.getAllByRole("button")) await expect(button).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Página 3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          '`classNames` em `first` e `summary`, e o `summary` trocado por `slots` ("Lote 5/12").',
      },
    },
  },
  args: {
    layout: "edges",
    page: 5,
    pageCount: 12,
    onPageChange: fn(),
    className: "rounded-md border border-border p-2",
    classNames: {
      first: "text-primary",
      summary: "font-medium",
    },
    slots: {
      summary: ({ page, pageCount }) => `Lote ${page}/${pageCount}`,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Lote 5/12")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Primeira página" })).toHaveClass(
      "text-primary",
    );
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { page: 3, pageCount: 12, onPageChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Abaixo de 640px (`sm`), os números saem e ficam anterior, "Página X de Y" e próxima.
    await expect(canvas.getByText("Página 3 de 12")).toBeVisible();
    // Escondido por `display: none`, o botão sai da árvore de acessibilidade.
    await expect(canvas.queryByRole("button", { name: "Página 2" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Próxima página" })).toBeVisible();
  },
});

export const BordasNoCelular = meta.story({
  name: "Bordas no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { layout: "edges", page: 5, pageCount: 12, onPageChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // `edges` cabe numa linha só, sem corte por largura.
    const nav = canvas.getByRole("navigation");
    const buttons = canvas.getAllByRole("button");
    await expect(buttons).toHaveLength(4);
    for (const button of buttons) await expect(button).toBeVisible();
    const tops = new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().top)));
    await expect(tops.size).toBe(1);
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});

export const ResumoLongoNoCelular = meta.story({
  name: "Resumo longo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    layout: "compact",
    page: 3,
    pageCount: 14,
    onPageChange: fn(),
    slots: { summary: "Faturas 41–60 de 271 · página 3 de 14 · por vencimento" },
  },
  // O resumo longo quebra em linhas entre as setas: nenhuma seta desce sozinha.
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation");
    const prev = canvas.getByRole("button", { name: "Página anterior" }).getBoundingClientRect();
    const next = canvas.getByRole("button", { name: "Próxima página" }).getBoundingClientRect();
    await expect(next.top).toBe(prev.top);
    await expect(next.left).toBeGreaterThan(prev.right);
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});

export const PorBreakpoint = meta.story({
  name: "Por breakpoint",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { layout: { mobile: "edges" }, page: 5, pageCount: 12, onPageChange: fn() },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 390px. `layout={{ mobile: "edges" }}`: no celular, primeira, anterior, "5 de 12", próxima e última; a partir de 768px (`md`), a janela de números. A troca é JS, na hidratação (no servidor, a da `base`).',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Primeira página" })).toBeVisible();
    // Só o `edges` mostra o resumo curto; o `numbers` diria "Página 5 de 12".
    await expect(canvas.getByText("5 de 12")).toBeVisible();
  },
});
