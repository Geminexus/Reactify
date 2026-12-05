import { fn } from "storybook/test";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  LayoutGridIcon,
  ListIcon,
  PackageIcon,
  ReceiptIcon,
  StrikethroughIcon,
  TruckIcon,
  UnderlineIcon,
} from "lucide-react";

import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import {
  ButtonToggle,
  type ButtonToggleItem,
} from "@geminexus/reactify/components/actions/button-toggle/button-toggle";
import preview from "../../.storybook/preview";

const views: ButtonToggleItem[] = [
  { value: "lista", label: "Lista", icon: <ListIcon aria-hidden /> },
  { value: "grade", label: "Grade", icon: <LayoutGridIcon aria-hidden /> },
];

const periods: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual" },
];

const formatting: ButtonToggleItem[] = [
  { value: "negrito", label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { value: "italico", label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { value: "sublinhado", label: "Sublinhado", icon: <UnderlineIcon aria-hidden /> },
  { value: "riscado", label: "Riscado", icon: <StrikethroughIcon aria-hidden /> },
];

const alignment: ButtonToggleItem[] = [
  { value: "esquerda", label: "Alinhar à esquerda", icon: <AlignLeftIcon aria-hidden /> },
  { value: "centro", label: "Centralizar", icon: <AlignCenterIcon aria-hidden /> },
  { value: "direita", label: "Alinhar à direita", icon: <AlignRightIcon aria-hidden /> },
];

const meta = preview.meta({
  title: "Ações/ButtonToggle",
  component: ButtonToggle,
  args: {
    label: "Período do relatório",
    items: periods,
    defaultValue: ["30"],
    multiple: false,
    mandatory: true,
    iconOnly: false,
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
        "Os itens: `value`, `label`, `icon` e `disabled` (texto é o motivo, mostrado no tooltip).",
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
      description: "Marca vários itens ao mesmo tempo.",
      table: { defaultValue: { summary: "false" } },
    },
    mandatory: {
      control: "boolean",
      description: "O último marcado não desmarca.",
      table: { defaultValue: { summary: "false" } },
    },
    iconOnly: {
      control: "boolean",
      description: "Só o ícone; o `label` do item vira o nome acessível e a dica.",
      table: { defaultValue: { summary: "false" } },
    },
    variant: {
      control: "inline-radio",
      options: ["outlined", "tonal", "text"],
      description: "Estilo do grupo.",
      table: { defaultValue: { summary: "outlined" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Papel da cor do item marcado.",
      table: { defaultValue: { summary: "primary" } },
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg", "xl", "full"],
      description: "Raio do grupo.",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura dos itens.",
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
      description: "Classes por parte: `item` e `icon` (`buttonToggleParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Grupo de botões de alternância: uma parada de Tab e as setas entre os itens, com \`aria-pressed\` no marcado.

**Quando usar**
- Trocar a exibição de uma lista (lista ou grade).
- Escolher o período ou a unidade de um relatório.
- Ligar e desligar formatações independentes (\`multiple\`).

**Quando não usar**
- Para escolher um entre muitos valores num formulário: use o campo \`radio\` ou \`select\`.
- Para filtros com rótulos longos ou que quebram de linha: use o \`ChipGroup\`.
- Para trocar de painel com conteúdo: use \`Tabs\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const ListaOuGrade = meta.story({
  name: "Lista ou grade",
  args: {
    label: "Exibição dos produtos",
    items: views,
    defaultValue: ["lista"],
    iconOnly: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`iconOnly` com `mandatory`: cada item mostra só o ícone; o `label` vira o nome acessível e a dica no mouse e no foco.",
      },
    },
  },
});

export const Periodo = meta.story({
  name: "Período",
  args: { variant: "tonal" },
  parameters: {
    docs: {
      description: {
        story:
          "`tonal` para a barra de filtros de um relatório. O item com `disabled` em texto segue focável e mostra o motivo.",
      },
    },
  },
});

export const Multiplo = meta.story({
  name: "Múltiplo",
  parameters: {
    docs: {
      description: {
        story:
          "Formatação com `multiple` (cada item liga e desliga sozinho) ao lado do alinhamento do texto, um por vez e sempre com um marcado.",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonToggle
        {...args}
        label="Formatação"
        items={formatting}
        defaultValue={["negrito"]}
        multiple
        mandatory={false}
        iconOnly
      />
      <ButtonToggle
        {...args}
        label="Alinhamento do texto"
        items={alignment}
        defaultValue={["esquerda"]}
        multiple={false}
        mandatory
        iconOnly
      />
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "No celular, cada item tem 44px de altura (alvo de toque).",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <ButtonToggle {...args} />
      <ButtonToggle
        {...args}
        label="Exibição dos produtos"
        items={views}
        defaultValue={["grade"]}
        iconOnly
      />
    </div>
  ),
});

export const Customizado = meta.story({
  args: {
    variant: "text",
    rounded: "full",
    className: "gap-2",
    classNames: {
      item: "px-5",
      icon: "opacity-70",
    },
    items: [
      { value: "pedidos", label: "Pedidos", icon: <PackageIcon aria-hidden /> },
      { value: "entregas", label: "Entregas", icon: <TruckIcon aria-hidden /> },
      { value: "faturas", label: "Faturas", icon: <ReceiptIcon aria-hidden /> },
    ],
    label: "Origem dos dados",
    defaultValue: ["pedidos"],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`item` e `icon`, em `buttonToggleParts`), somadas às do kit; a raiz segue no `className`. As mesmas chaves valem na chave `ButtonToggle` dos padrões.",
      },
    },
  },
});
