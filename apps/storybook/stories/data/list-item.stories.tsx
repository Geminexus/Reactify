import { expect, fn } from "storybook/test";
import { FileTextIcon, PencilIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ListItem } from "@geminexus/reactify/components/data/list/list-item";
import { TruncatedText } from "@geminexus/reactify/components/content/truncated-text/truncated-text";
import preview from "../../.storybook/preview";

const longDescription =
  "Concilia os contratos de manutenção predial de março com as notas fiscais recebidas, aponta divergências de valor e abre um chamado para cada fornecedor com pendência, anexando a planilha da conferência.";

const meta = preview.meta({
  title: "Dados/ListItem",
  component: ListItem,
  args: {
    icon: <FileTextIcon />,
    title: "Fatura 0042 · Papelaria Modelo",
    description: "Vence em 10 de dezembro; boleto enviado ao cliente.",
    meta: "há 2 dias",
    density: "default",
    selected: false,
    disabled: false,
  },
  argTypes: {
    icon: { control: false, description: "Ícone antes do texto, no topo. Decorativo." },
    title: { control: "text", description: "Título do item." },
    description: {
      control: "text",
      description:
        "Texto de apoio na linha de baixo, da coluna do título até a borda direita; quebra inteiro, sem corte.",
    },
    meta: { control: "text", description: "Dado curto à direita (data, contagem, indicador)." },
    actions: { control: false, description: "Botões do item, na ponta direita." },
    media: {
      control: false,
      description:
        "Mídia antes do texto (avatar, miniatura, placa), no topo. Lida pelo leitor de tela; com ela, o `icon` não aparece.",
    },
    children: {
      control: false,
      description: "Conteúdo extra sob a descrição (linha de dados, carimbo).",
    },
    className: { control: false, description: "Classe extra no item." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `media`, `title`, `description`, `meta` e `actions` (`listItemParts`).",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Respiro vertical, na escala de linha.",
      table: { defaultValue: { summary: "default" } },
    },
    selected: {
      control: "boolean",
      description:
        "Item escolhido: título no peso 600 e ícone na cor do texto (`data-selected`). O segundo sinal (fundo, fio, visto) e o anúncio são do pai.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Esmaece o item; o bloqueio da interação é do pai.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "Conteúdo de um item de lista (ícone, título, descrição, meta e ações), sem papel ARIA.",
      },
    },
  },
});

export const Playground = meta.story();

export const Densidades = meta.story({
  render: (args) => (
    <div className="flex flex-col divide-y divide-border">
      <ListItem {...args} density="compact" title="compact" />
      <ListItem {...args} density="default" title="default" />
      <ListItem {...args} density="comfortable" title="comfortable" />
    </div>
  ),
});

export const DescricaoLonga = meta.story({
  name: "Descrição longa",
  args: { description: longDescription },
});

export const ComAcoes = meta.story({
  name: "Com ações",
  args: {
    actions: (
      <Button variant="text" color="neutral" size="icon" aria-label="Editar" onClick={fn()}>
        <PencilIcon aria-hidden />
      </Button>
    ),
  },
});

export const Escolhido = meta.story({
  args: { selected: true },
});

export const Desabilitado = meta.story({
  args: {
    disabled: true,
    description: "Indisponível: a fatura foi cancelada pelo financeiro.",
  },
  parameters: {
    // O título esmaecido fica fora do contraste (o WCAG 1.4.3 isenta
    // componente inativo); a descrição com o motivo continua medida.
    a11y: { context: { exclude: ["[data-slot=list-item-title]"] } },
  },
});

export const ComMidia = meta.story({
  name: "Com mídia",
  args: {
    media: (
      <span className="flex size-10 items-center justify-center rounded-md bg-secondary text-meta font-semibold text-secondary-foreground">
        PM
      </span>
    ),
    description: longDescription,
  },
});

export const DescricaoNaLinhaDeBaixo = meta.story({
  name: "Descrição na linha de baixo",
  args: {
    media: (
      <span className="flex size-10 items-center justify-center rounded-md bg-secondary text-meta font-semibold text-secondary-foreground">
        PM
      </span>
    ),
    title: "Contrato 0318 · Papelaria Modelo",
    description: longDescription,
    meta: "há 2 dias",
    actions: (
      <Button variant="text" color="neutral" size="icon" aria-label="Editar" onClick={fn()}>
        <PencilIcon aria-hidden />
      </Button>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>("[data-slot=list-item]")!;
    const title = canvas.getByText("Contrato 0318 · Papelaria Modelo");
    const description = canvas.getByText(longDescription);
    const rootBox = root.getBoundingClientRect();
    const rowRight = rootBox.right - Number.parseFloat(getComputedStyle(root).paddingRight);
    const box = description.getBoundingClientRect();
    await expect(Math.abs(box.right - rowRight)).toBeLessThanOrEqual(1);
    await expect(Math.abs(box.left - title.getBoundingClientRect().left)).toBeLessThanOrEqual(1);
  },
});

export const SoTitulo = meta.story({
  name: "Só o título, no meio da mídia",
  args: {
    media: (
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground">
        PM
      </span>
    ),
    title: "Papelaria Modelo",
    description: undefined,
    meta: undefined,
    actions: undefined,
  },
  parameters: {
    docs: { description: { story: "Sem descrição, o título fica no meio da altura da mídia." } },
  },
  play: async ({ canvas }) => {
    const title = canvas.getByText("Papelaria Modelo").getBoundingClientRect();
    const media = canvas.getByText("PM").getBoundingClientRect();
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2;
    await expect(Math.abs(middle(title) - middle(media))).toBeLessThanOrEqual(1);
  },
});

const longTitle =
  "Contrato de manutenção predial 0318 · Papelaria Modelo · unidade centro e depósito";

export const TituloClicavelCortado = meta.story({
  name: "Título clicável cortado",
  args: {
    title: <TruncatedText text={longTitle} />,
    textValue: longTitle,
    description: undefined,
    meta: "há 2 dias",
    onClick: fn(),
    actions: undefined,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com onClick, o TruncatedText do título corta antes da meta, sem passar por cima dela.",
      },
    },
  },
  render: (args) => (
    <div className="w-80">
      <ListItem {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: longTitle });
    const meta = canvas.getByText("há 2 dias");
    await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(
      meta.getBoundingClientRect().left,
    );
  },
});

export const Customizado = meta.story({
  args: {
    title: "Pedido 1042 · Mercado Bom Preço",
    description: longDescription,
    meta: "3 itens",
    actions: (
      <Button variant="text" color="neutral" size="sm" onClick={fn()}>
        <PencilIcon />
        Editar
      </Button>
    ),
    className: "rounded-md px-3",
    classNames: {
      media: "text-primary",
      title: "font-semibold",
      description: "italic",
      meta: "rounded-full bg-muted px-2",
      actions: "border-l border-border pl-2",
    },
  },
});
