import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CircleCheckIcon, TagIcon, TruckIcon } from "lucide-react";

import { kitTones, type KitVariant } from "../../../foundations/vocabulary";
import { Chip } from "./chip";

const variants: KitVariant[] = ["flat", "tonal", "outlined", "text", "plain"];

const longLabel = "Conciliação dos contratos de manutenção predial de março";

const meta = {
  title: "Conteúdo/Chip",
  component: Chip,
  args: {
    children: "Ativo",
    variant: "tonal",
    color: "neutral",
    density: "default",
    closable: false,
    onClose: fn(),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: variants,
      description: "Estilo da superfície.",
      table: { defaultValue: { summary: "tonal" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Papel: um tom do kit ou uma cor livre (`#3366ff`).",
      table: { defaultValue: { summary: "neutral" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura e espaçamento.",
      table: { defaultValue: { summary: "default" } },
    },
    prependIcon: { control: false, description: "Ícone antes do rótulo (decorativo)." },
    appendIcon: { control: false, description: "Ícone depois do rótulo (decorativo)." },
    closable: {
      control: "boolean",
      description: "Mostra o botão de fechar, que chama `onClose`.",
      table: { defaultValue: { summary: "false" } },
    },
    onClose: { control: false, description: "Chamado no clique do botão de fechar." },
    closeLabel: {
      control: "text",
      description: 'Nome acessível do fechar. Padrão: `chipClose` das mensagens ("Remover").',
    },
    children: { control: "text", description: "O rótulo." },
  },
  parameters: {
    docs: {
      description: {
        component: `Rótulo curto num tom: atributo, filtro aplicado, etiqueta. Superfície estática; só o fechar é interativo. Numa linha é pílula; sem espaço, o rótulo quebra e a pílula vira cantos de cartão, sem cortar o texto.

**Quando usar**
- Atributo de um recurso (modelo, ambiente, categoria).
- Filtro aplicado, com \`closable\` para removê-lo.

**Quando não usar**
- Para o estado de um pedido: use o \`StatusBadge\`.
- Para ação: o chip não é clicável; use um \`Button\`.
- Para contagem: use o texto tabular ou a \`Metric\`.`,
      },
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matriz: Story = {
  name: "Variantes e cores",
  parameters: {
    docs: {
      description: { story: "Cada `variant` em cada tom do kit, mais uma cor livre." },
    },
  },
  render: (args) => (
    <div className="flex flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-meta text-muted-foreground">{variant}</span>
          {[...kitTones, "#7c3aed"].map((color) => (
            <Chip key={color} {...args} variant={variant} color={color}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const IconesEFechar: Story = {
  name: "Ícones e fechar",
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip {...args} prependIcon={<TruckIcon />}>
        Frete expresso
      </Chip>
      <Chip {...args} color="success" appendIcon={<CircleCheckIcon />}>
        Publicado
      </Chip>
      <Chip {...args} variant="outlined" prependIcon={<TagIcon />} closable>
        Categoria: financeiro
      </Chip>
      <Chip {...args} variant="flat" color="primary" closable closeLabel="Remover filtro Modelo">
        Modelo: rápido
      </Chip>
    </div>
  ),
};

export const Densidades: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <Chip key={density} {...args} density={density} prependIcon={<TagIcon />} closable>
          {density}
        </Chip>
      ))}
    </div>
  ),
};

export const TextoLongo: Story = {
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story:
          "Sem espaço, o rótulo quebra e a pílula vira cantos de cartão; o texto nunca é cortado. O quadro tracejado é a largura disponível.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-80 flex-col items-start gap-2 border border-dashed border-border p-2">
      <Chip {...args}>Curto</Chip>
      <Chip {...args} prependIcon={<TagIcon />} closable>
        {longLabel}
      </Chip>
      <Chip {...args} variant="outlined" color="progress">
        {longLabel}
      </Chip>
    </div>
  ),
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Chip {...args} closable>
        Ambiente: produção
      </Chip>
      <Chip {...args} color="info" prependIcon={<TagIcon />} closable>
        {longLabel}
      </Chip>
      <Chip {...args} variant="outlined">
        Frete expresso
      </Chip>
    </div>
  ),
};
