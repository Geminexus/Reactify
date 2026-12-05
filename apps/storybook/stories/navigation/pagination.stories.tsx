import { useState } from "react";
import { expect, fn, within } from "storybook/test";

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
        component: `Troca de página, em quatro desenhos (\`layout\`): \`numbers\` (padrão), \`arrows\`, \`edges\` e \`compact\`.

**Responsividade**
- Só \`numbers\` muda com a largura. Abaixo de 640px de tela (\`sm\`), a janela de números some: ficam as setas de anterior e próxima e o texto "Página X de Y" entre elas.
- A partir de 640px, aparecem os números da janela, com reticências nos saltos. Com \`showEdges\`, a primeira e a última página (« e ») seguem os números: também só aparecem a partir de 640px.
- \`arrows\`, \`edges\` e \`compact\` têm o mesmo desenho em toda largura.
- \`layout\` por breakpoint troca o desenho pela largura (\`{ mobile: "edges" }\`).

**Quando usar**
- Lista que o servidor entrega por página (pedidos, faturas, arquivos).
- \`edges\` para listas longas em que ir ao início e ao fim importa; \`compact\` ou \`arrows\` onde falta espaço.

**Quando não usar**
- Feed que carrega mais ao rolar.

O rodapé da DataTable usa esta peça sem prop própria: o desenho dele vem dos padrões (\`KitDefaults\`, chave \`Pagination\`).`,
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

export const Numeros = meta.story({
  name: "Números",
  args: { layout: "numbers", page: 5, pageCount: 12 },
  parameters: {
    docs: {
      description: {
        story:
          'O desenho padrão. A partir de 640px (`sm`), a janela de números com reticências; abaixo disso, anterior, "Página X de Y" e próxima.',
      },
    },
  },
});

export const NumerosComBordas = meta.story({
  name: "Números com bordas",
  args: { layout: "numbers", showEdges: true, page: 5, pageCount: 12 },
  parameters: {
    docs: {
      description: {
        story:
          "`showEdges` põe primeira e última página nas pontas. Elas seguem os números: abaixo de 640px (`sm`) somem com eles.",
      },
    },
  },
});

export const Bordas = meta.story({
  args: { layout: "edges", page: 5, pageCount: 12 },
  parameters: {
    docs: {
      description: {
        story: 'Primeira, anterior, "5 de 12", próxima e última, em toda largura.',
      },
    },
  },
});

export const Setas = meta.story({
  args: { layout: "arrows", page: 5, pageCount: 12 },
  parameters: {
    docs: {
      description: {
        story:
          'Só anterior e próxima. O "Página X de Y" fica oculto, mas um leitor de tela o anuncia a cada troca.',
      },
    },
  },
});

export const Compacta = meta.story({
  args: { layout: "compact", page: 5, pageCount: 12 },
  parameters: {
    docs: {
      description: { story: 'Anterior, "Página X de Y" e próxima, em toda largura.' },
    },
  },
});

export const JanelaLarga = meta.story({
  name: "Janela larga",
  args: { siblings: 2, boundaries: 2, page: 20, pageCount: 40, onPageChange: fn() },
  parameters: {
    docs: {
      description: {
        story:
          "`siblings` (2) são as páginas de cada lado da atual; `boundaries` (2), as coladas em cada ponta. Em 40 páginas, na 20: 1 2 … 18 19 20 21 22 … 39 40.",
      },
    },
  },
});

export const NoMeio = meta.story({
  name: "No meio de muitas páginas",
  args: { page: 10, pageCount: 40, onPageChange: fn() },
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
          'Classes por parte com `classNames` (`first`, `prev`, `next`, `last`, `page`, `current`, `ellipsis` e `summary`, em `paginationParts`), somadas às do kit, e o texto do `summary` trocado por `slots`: aqui, na variante `edges` (sem números), o botão da primeira página fica em destaque e o resumo vira "Lote 5/12", em peso 500. Em `numbers`, os números e as reticências só aparecem a partir de 640px (`sm`) e o `summary` só abaixo disso. A raiz (o `nav`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Pagination`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.',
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
