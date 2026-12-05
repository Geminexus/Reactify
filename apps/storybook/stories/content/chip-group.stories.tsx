import { fn } from "storybook/test";
import { ShirtIcon, SofaIcon, SmartphoneIcon, UtensilsIcon } from "lucide-react";

import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import {
  ChipGroup,
  type ChipGroupItem,
} from "@geminexus/reactify/components/content/chip/chip-group";
import preview from "../../.storybook/preview";

const statuses: ChipGroupItem[] = [
  { value: "pago", label: "Pago" },
  { value: "separacao", label: "Em separação" },
  { value: "enviado", label: "Enviado" },
  { value: "entregue", label: "Entregue" },
  { value: "estornado", label: "Estornado", disabled: "Só para pedidos pagos no cartão" },
];

const categories: ChipGroupItem[] = [
  { value: "eletronicos", label: "Eletrônicos", icon: <SmartphoneIcon aria-hidden /> },
  { value: "casa", label: "Casa e móveis", icon: <SofaIcon aria-hidden /> },
  { value: "cozinha", label: "Cozinha", icon: <UtensilsIcon aria-hidden /> },
  { value: "moda", label: "Moda", icon: <ShirtIcon aria-hidden /> },
];

const sizes: ChipGroupItem[] = ["PP", "P", "M", "G", "GG"].map((size) => ({
  value: size,
  label: size,
}));

const meta = preview.meta({
  title: "Conteúdo/ChipGroup",
  component: ChipGroup,
  args: {
    label: "Status do pedido",
    items: statuses,
    defaultValue: ["pago"],
    multiple: true,
    mandatory: false,
    filter: true,
    variant: "outlined",
    color: "primary",
    density: "default",
    disabled: false,
    onValueChange: fn(),
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "Os chips: `value`, `label`, `icon` e `disabled` (texto é o motivo, mostrado no tooltip).",
    },
    label: { control: "text", description: "Nome acessível do grupo." },
    value: { control: false, description: "Valores marcados (controlado)." },
    defaultValue: {
      control: "object",
      description: "Valores marcados no início (não controlado).",
      table: { defaultValue: { summary: "[]" } },
    },
    onValueChange: { control: false, description: "Chamado com a lista nova a cada mudança." },
    multiple: {
      control: "boolean",
      description: "Marca vários chips ao mesmo tempo.",
      table: { defaultValue: { summary: "false" } },
    },
    mandatory: {
      control: "boolean",
      description: "O último marcado não desmarca.",
      table: { defaultValue: { summary: "false" } },
    },
    filter: {
      control: "boolean",
      description: "O chip marcado ganha o ✓ antes do rótulo.",
      table: { defaultValue: { summary: "false" } },
    },
    variant: {
      control: "inline-radio",
      options: ["outlined", "tonal", "text", "flat", "plain"],
      description: "Estilo do chip solto; o marcado é sempre `tonal` no `color`.",
      table: { defaultValue: { summary: "outlined" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Papel da cor do chip marcado.",
      table: { defaultValue: { summary: "primary" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura e espaçamento de cada chip.",
      table: { defaultValue: { summary: "default" } },
    },
    disabled: {
      control: "boolean",
      description: "Bloqueia o grupo todo.",
      table: { defaultValue: { summary: "false" } },
    },
    className: { control: false, description: "Classes do grupo (a raiz)." },
    classNames: {
      control: false,
      description: "Classes por parte: `chip` (`chipGroupParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Grupo de chips que marcam, com uma parada de Tab e as setas entre os chips. O marcado tem \`aria-pressed\`; com \`filter\`, ganha o ✓. Os chips quebram de linha quando não cabem.

**Quando usar**
- Filtros rápidos sobre uma lista (status do pedido, categoria).
- Escolha de uma opção curta entre poucas (tamanho, cor).

**Quando não usar**
- Para trocar a exibição ou o período: use o \`ButtonToggle\`.
- Para escolher muitas opções num formulário: use o campo \`checkbox\` ou o \`autocomplete\` múltiplo.
- Para mostrar filtros aplicados que se removem: use o \`Chip\` com \`onClose\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const FiltroDeStatus = meta.story({
  name: "Filtro de status",
  parameters: {
    docs: {
      description: {
        story:
          "`filter` com `multiple`: cada status marcado ganha o ✓. O desabilitado com motivo segue nas setas, não marca e mostra o motivo no tooltip.",
      },
    },
  },
});

export const Multiplo = meta.story({
  name: "Múltiplo",
  args: {
    label: "Categorias",
    items: categories,
    defaultValue: ["eletronicos", "cozinha"],
    filter: false,
    variant: "tonal",
  },
  parameters: {
    docs: {
      description: {
        story: "Sem `filter`, o marcado se distingue pela cor; o ícone de cada chip fica à frente.",
      },
    },
  },
});

export const Obrigatorio = meta.story({
  name: "Obrigatório",
  args: {
    label: "Tamanho",
    items: sizes,
    defaultValue: ["M"],
    multiple: false,
    mandatory: true,
    filter: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`mandatory` sem `multiple`: sempre há um tamanho marcado; marcar outro troca, clicar no marcado não desmarca.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Em 390, os chips quebram de linha; a área de toque de cada um chega a 44px de altura sem mudar o desenho.",
      },
    },
  },
  args: {
    label: "Filtros do estoque",
    items: [
      ...statuses.slice(0, 4),
      { value: "baixo", label: "Estoque baixo" },
      { value: "reposicao", label: "Aguardando reposição do fornecedor" },
    ],
    defaultValue: ["pago", "baixo"],
  },
});

export const Customizado = meta.story({
  args: {
    className: "gap-x-3",
    classNames: { chip: "font-medium shadow-xs" },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`chip`, em `chipGroupParts`), somadas às do kit; a raiz segue no `className`. As mesmas chaves valem na chave `ChipGroup` dos padrões.",
      },
    },
  },
});
