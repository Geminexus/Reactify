import { expect, fn } from "storybook/test";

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
    wrap: {
      control: "object",
      description: "Quebra em linhas (true) ou uma linha que rola (false); aceita breakpoint.",
      table: { defaultValue: { summary: "true" } },
    },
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
        component:
          "Grupo de chips que marcam (filtros, categorias, tamanhos): uma parada de Tab e as setas entre os chips; quebram de linha quando não cabem.",
      },
    },
  },
});

export const Playground = meta.story();

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "O chip solto em cada `variant`; o marcado é sempre `tonal` no `color`. Com `filter`, o marcado ganha o ✓.",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["outlined", "tonal", "text"] as const).map((variant) => (
        <ChipGroup {...args} key={variant} label={`Status (${variant})`} variant={variant} />
      ))}
    </div>
  ),
});

export const DesabilitadoComMotivo = meta.story({
  name: "Desabilitado com motivo",
  parameters: {
    docs: {
      description: {
        story:
          "O chip com `disabled` em texto segue nas setas, não marca e mostra o motivo no tooltip.",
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

export const LinhaQueRola = meta.story({
  name: "Linha que rola no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Com wrap={{ mobile: false }}, no celular os chips ficam numa linha só que rola de lado, cada um inteiro; a ponta com chip escondido esmaece.",
      },
    },
  },
  args: {
    label: "Filtros do estoque",
    wrap: { mobile: false },
    items: [
      ...statuses.slice(0, 4),
      { value: "baixo", label: "Estoque baixo" },
      { value: "reposicao", label: "Aguardando reposição do fornecedor" },
    ],
    defaultValue: ["pago"],
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Filtros do estoque" });
    const chips = [...group.querySelectorAll<HTMLElement>("button")];
    const top = chips[0].getBoundingClientRect().top;
    // Uma linha só: todos no mesmo topo.
    for (const chip of chips) await expect(chip.getBoundingClientRect().top).toBeCloseTo(top, 0);
    // A linha rola, e o chip longo não encolhe (o texto cabe inteiro nele).
    await expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
    const long = chips.at(-1) as HTMLElement;
    await expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth + 1);
    await expect(group).toHaveAttribute("data-scroll-end");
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
