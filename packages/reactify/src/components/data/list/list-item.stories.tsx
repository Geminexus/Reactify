import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FileTextIcon, PencilIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { ListItem } from "./list-item";

const longDescription =
  "Concilia os contratos de manutenção predial de março com as notas fiscais recebidas, aponta divergências de valor e abre um chamado para cada fornecedor com pendência, anexando a planilha da conferência.";

const meta = {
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
      description: "Texto de apoio; a descrição longa quebra inteira, sem corte.",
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
        component: `Conteúdo de um item de lista: ícone, título, descrição, meta e ações. Só apresentação, sem papel ARIA: quem o usa (opção do Autocomplete, linha da List, comando da CommandPalette) dá o papel e o comportamento.

**Quando usar**
- Dentro de uma peça que já é lista: o \`renderItem\` do Autocomplete, a linha de uma lista.

**Quando não usar**
- Solto como lista: use a \`List\`, que dá papel, estados de carregamento e vazio.
- Para um rótulo curto num tom: use o \`Chip\`.`,
      },
    },
  },
} satisfies Meta<typeof ListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Densidades: Story = {
  render: (args) => (
    <div className="flex flex-col divide-y divide-border">
      <ListItem {...args} density="compact" title="compact" />
      <ListItem {...args} density="default" title="default" />
      <ListItem {...args} density="comfortable" title="comfortable" />
    </div>
  ),
};

export const DescricaoLonga: Story = {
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
};

export const ComAcoes: Story = {
  name: "Com ações",
  args: {
    actions: (
      <Button variant="text" color="neutral" size="icon" aria-label="Editar" onClick={fn()}>
        <PencilIcon aria-hidden />
      </Button>
    ),
  },
};

export const Escolhido: Story = {
  args: { selected: true },
};

export const Desabilitado: Story = { args: { disabled: true } };

export const ComMidia: Story = {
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
};
