import { expect, fn } from "storybook/test";
import { FileTextIcon, PencilIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ListItem } from "@geminexus/reactify/components/data/list/list-item";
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
        component: `Conteúdo de um item de lista: ícone, título, descrição, \`meta\` e ações. Só apresentação, sem papel ARIA: quem o usa (opção do Autocomplete, linha da List, comando da CommandPalette) dá o papel e o comportamento.

**Quando usar**
- Dentro de uma peça que já é lista: o \`renderItem\` do Autocomplete, a linha de uma lista.

**Quando não usar**
- Solto como lista: use a \`List\`, que dá papel, estados de carregamento e vazio.
- Para um rótulo curto num tom: use o \`Chip\`.`,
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
  parameters: {
    docs: {
      description: {
        story:
          "A descrição quebra quantas linhas precisar, sem corte; o ícone fica no topo, na altura da primeira linha do título.",
      },
    },
  },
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
    docs: {
      description: {
        story:
          "Esmaece o ícone, o título e as ações; a descrição, onde vai o motivo, fica com o contraste normal.",
      },
    },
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
  parameters: {
    docs: {
      description: {
        story:
          "A mídia (aqui, um avatar de iniciais) fica no topo do item, também com descrição longa e no celular.",
      },
    },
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
  parameters: {
    docs: {
      description: {
        story:
          "A primeira linha é mídia, título, `meta` e ações; a descrição desce para a linha de baixo, alinhada ao título e indo até a borda direita, por baixo do `meta` e das ações.",
      },
    },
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

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`media`, `title`, `description`, `meta` e `actions`, listadas em `listItemParts`), somadas às do kit: aqui o título ganha peso, a descrição longa fica em itálico e quebra inteira, o `meta` vira um selo e as ações ganham um fio à esquerda. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `ListItem`); no conflito, vence a da instância. O item não muda por largura: o texto quebra e a mídia, o `meta` e as ações ficam no topo.",
      },
    },
  },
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
