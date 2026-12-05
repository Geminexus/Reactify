import { expect, userEvent, waitFor, within } from "storybook/test";

import { IconsExample, InvoiceExample, SetupPanel, SubtreeExample } from "./customization-examples";
import preview from "../../../../apps/storybook/.storybook/preview";

// Os exemplos da página Fundamentos/Customização (`customizacao.mdx`, ligada
// por `<Meta of>`). Ficam na lateral, abaixo da página, para quem procura a
// customização achar os quadros. `!manifest`: não são peças do kit; a página
// continua no manifesto de docs.
const meta = preview.meta({
  title: "Fundamentos/Customização",
  tags: ["!autodocs", "!manifest"],
  parameters: { layout: "padded" },
});

export const SetupDoApp = meta.story({
  name: "Setup do app",
  parameters: {
    docs: {
      description: {
        story:
          'Um painel de pedidos sob um `KitProvider` com `defaults` de Card (fio sob o cabeçalho e ações no pé, com cartões da mesma altura), Button (tonal, em pílula), Tooltip (atraso de 150 ms e largura máxima) e CodeBlock (tema do realce, que vale também no bloco do Markdown). "Cancelar pedido" chama `confirm()` com `slots` e `classNames` na própria chamada; o lápis abre um diálogo cujo "Descartar" vem de um `KitDefaults` com a chave `Confirmation`. No app, a chave `Confirmation` vai nos `defaults` do provider raiz, o único que chega ao `confirm()`; na vitrine, a raiz é o decorator. A partir de 768px (`md`) os cartões ficam lado a lado.',
      },
    },
  },
  render: () => <SetupPanel />,
  // A confirmação customizada pela chamada: o título trocado por slot continua
  // nomeando o alertdialog, e "Manter pedido" fecha sem cancelar.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getAllByRole("button", { name: "Cancelar pedido" })[0]);
    const dialog = await body.findByRole("alertdialog", { name: "Cancelar o pedido 1042?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Manter pedido" }));
    await waitFor(() => expect(body.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(canvas.getAllByRole("button", { name: "Cancelar pedido" })).toHaveLength(2);
  },
});

export const Subarvore = meta.story({
  name: "Subárvore",
  parameters: {
    // Duas colunas com o mesmo cartão para comparar: as seções repetem o
    // nome por causa da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          "O mesmo cartão fora e dentro de um `KitDefaults`. Os padrões de fora (no lugar do provider raiz) põem o fio sob o cabeçalho; o `KitDefaults` soma o sublinhado ao título, e o cabeçalho continua com o fio: as classes somam. A citação do Markdown troca de elemento pelo slot `blockquote`: o slot substitui, e no Markdown troca o elemento inteiro. Abaixo de 1024px (`lg`) as colunas ficam uma sobre a outra.",
      },
    },
  },
  render: () => <SubtreeExample />,
});

export const MarkdownComWrapper = meta.story({
  name: "Markdown com wrapper",
  parameters: {
    docs: {
      description: {
        story:
          "Uma fatura em Markdown. O slot `table` embrulha `renderDefault()` numa `<figure>` com legenda e total: a tabela do kit continua com a rolagem e as classes de `classNames` (`th` com fundo, `td` com algarismos tabulares). O layout não muda por largura; a tabela rola dentro da própria caixa no celular.",
      },
    },
  },
  render: () => <InvoiceExample />,
});

export const Icones = meta.story({
  name: "Ícones",
  parameters: {
    // Dois quadros iguais para comparar: as seções repetem o nome por causa
    // da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          "O `icons` do `KitProvider` troca `close` (o fechar do Chip) e `check` (a marca do Checkbox) por ícones de ponta reta. Os papéis que faltam no mapa ficam no padrão. Abaixo de 1024px (`lg`) os quadros ficam um sobre o outro.",
      },
    },
  },
  render: () => <IconsExample />,
});

export const NoCelular = meta.story({
  name: "No celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "O painel do setup a 390px. Abaixo de 768px (`md`) os cartões ficam um sobre o outro; as classes e os slots dos padrões valem igual em toda largura.",
      },
    },
  },
  render: () => <SetupPanel />,
});
