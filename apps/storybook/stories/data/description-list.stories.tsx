import { CalendarIcon, MailIcon, MapPinIcon, PhoneIcon, UserIcon } from "lucide-react";

import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { DescriptionList } from "@geminexus/reactify/components/data/description-list/description-list";
import preview from "../../.storybook/preview";

const order = [
  { label: "Cliente", value: "Ana Souza" },
  {
    label: "Situação",
    value: (
      <Chip variant="tonal" color="success">
        Pago
      </Chip>
    ),
  },
  { label: "Entrega prevista", value: "14/12/2026", icon: <CalendarIcon aria-hidden /> },
  { label: "Cupom", value: undefined },
  { label: "Total", value: "R$ 182,40" },
];

const customer = [
  { label: "Nome", value: "Mariana Albuquerque", icon: <UserIcon aria-hidden /> },
  {
    label: "E-mail",
    value: "mariana.albuquerque@exemplo.com",
    icon: <MailIcon aria-hidden />,
  },
  { label: "Telefone", value: "(11) 98765-4321", icon: <PhoneIcon aria-hidden /> },
  {
    label: "Endereço de entrega",
    value: "Rua das Laranjeiras, 1.280, apto. 42, Jardim Botânico, São Paulo, SP, 01452-000",
    icon: <MapPinIcon aria-hidden />,
    fullWidth: true,
  },
];

const meta = preview.meta({
  title: "Dados/DescriptionList",
  component: DescriptionList,
  args: { items: order, layout: "inline", columns: 1 },
  argTypes: {
    items: {
      control: "object",
      description:
        "Os pares `{ label, value }`, com `icon`, `fullWidth`, `id` e `className` opcionais.",
    },
    layout: {
      control: "inline-radio",
      options: ["inline", "stacked"],
      description:
        "Rótulo ao lado do valor (`inline`) ou acima dele (`stacked`); por breakpoint, da largura da própria lista.",
      table: { defaultValue: { summary: "inline" } },
    },
    columns: {
      control: "inline-radio",
      options: [1, 2, 3, 4],
      description: "Colunas de pares, por breakpoint da largura da própria lista.",
      table: { defaultValue: { summary: "1" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "O respiro de cada par; sem ela, a densidade da subárvore.",
    },
    loading: {
      control: "boolean",
      description: "Esqueleto nos valores; os rótulos ficam.",
      table: { defaultValue: { summary: "false" } },
    },
    empty: { control: false, description: "O que mostrar sem pares." },
    className: { control: false, description: "Classes extras na raiz." },
    classNames: {
      control: "object",
      description: "Classes por parte: `list`, `item`, `label`, `value` e `icon`.",
    },
    slots: { control: false, description: "Conteúdo do `label` e do `value` de cada par." },
  },
  parameters: {
    // A lista mede a própria largura: no layout centrado ela não teria largura própria.
    layout: "padded",
    docs: {
      description: { component: "Pares de rótulo e valor em texto, numa lista de definição." },
    },
  },
});

export const Playground = meta.story();

export const Colunas = meta.story({
  name: "Colunas e par na linha inteira",
  args: { items: customer, layout: "stacked", columns: { base: 1, sm: 2, lg: 3 } },
});

export const LayoutPorLargura = meta.story({
  name: "Layout pela largura",
  parameters: {
    docs: {
      description: {
        story:
          "O mesmo `layout` por breakpoint: a coluna estreita empilha, a larga põe lado a lado.",
      },
    },
  },
  render: () => (
    <div className="grid gap-6">
      <div className="max-w-xs">
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={order} />
      </div>
      <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={order} />
    </div>
  ),
});

export const Carregando = meta.story({ args: { loading: true } });

export const CarregandoSemItens = meta.story({
  name: "Carregando sem itens",
  args: { items: [], loading: true },
});

export const Vazio = meta.story({
  args: {
    items: [],
    empty: <p className="text-meta text-muted-foreground">Nenhum dado cadastrado.</p>,
  },
});

export const Celular = meta.story({
  args: { items: customer, columns: { base: 1, sm: 2 } },
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    density: "compact",
    classNames: { label: "text-foreground font-medium", value: "text-right" },
    slots: {
      value: ({ index }, renderDefault) =>
        index === order.length - 1 ? <strong>{renderDefault()}</strong> : renderDefault(),
    },
  },
});
