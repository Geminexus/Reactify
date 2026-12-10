import { fn } from "storybook/test";

import { Card } from "@geminexus/reactify/components/content/card/card";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Image } from "@geminexus/reactify/components/content/image/image";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import {
  ScrollRow,
  ScrollRowItem,
  type ScrollRowProps,
} from "@geminexus/reactify/components/shell/scroll-row/scroll-row";
import { useFormat } from "@geminexus/reactify/helpers";
import preview from "../../.storybook/preview";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { produtos } from "../../../docs/examples/scroll-row/produtos";

const categorias = [
  { value: "todas", label: "Todas" },
  { value: "cozinha", label: "Cozinha" },
  { value: "decoracao", label: "Decoração" },
  { value: "iluminacao", label: "Iluminação" },
  { value: "acessorios", label: "Acessórios" },
  { value: "moveis", label: "Móveis" },
  { value: "cama-e-banho", label: "Roupa de cama e banho" },
  { value: "jardim", label: "Jardim" },
  { value: "papelaria", label: "Papelaria" },
  // O `Chip` não mostra motivo: o item só fica desabilitado (fora das setas do teclado).
  { value: "brinquedos", label: "Brinquedos", disabled: true },
];

/** Os chips de categoria, cada um num `ScrollRowItem` com valor. */
function chipsDeCategoria() {
  return categorias.map((categoria) => (
    <ScrollRowItem key={categoria.value} value={categoria.value} disabled={categoria.disabled}>
      {({ selected, select, disabled }) => (
        <Chip selected={selected} disabled={disabled === true} onClick={select}>
          {categoria.label}
        </Chip>
      )}
    </ScrollRowItem>
  ));
}

/**
 * A fileira de capas: cada `Card` é filho direto da fileira (um item cada),
 * sem valor (a fileira não tem seleção).
 */
function FileiraDeCapas() {
  const { formatNumber } = useFormat();
  return (
    <ScrollRow label="Mais vendidos" snap="start" gap="md" bleed={{ mobile: true }}>
      {produtos.map((produto) => (
        <Card
          key={produto.id}
          href={`#produto-${produto.id}`}
          className="w-44"
          media={<Image src={produto.foto} alt="" aspect="photo" />}
          title={produto.nome}
          subtitle={<span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>}
        />
      ))}
    </ScrollRow>
  );
}

const meta = preview.meta({
  title: "Cascas/ScrollRow",
  component: ScrollRow,
  args: {
    label: "Categorias de produto",
    defaultValue: "todas",
    arrows: "auto",
    swipe: true,
    step: "page",
    snap: false,
    centerActive: false,
    bleed: false,
    gap: "sm",
    onValueChange: fn(),
    children: null,
  },
  argTypes: {
    label: { control: "text", description: "Nome acessível da fileira." },
    arrows: {
      control: "inline-radio",
      options: ["auto", "always", "never"],
      description:
        "Setas: `auto` só com estouro, `always` sempre, `never` nunca. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: '{ mobile: "never" } sobre "auto"' } },
    },
    swipe: {
      control: "boolean",
      description:
        "Rola pelo gesto (dedo, trackpad, arraste do mouse). Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "true" } },
    },
    step: {
      control: "inline-radio",
      options: ["page", "item"],
      description: "Passo das setas: a página visível alinhada a um item, ou um item.",
      table: { defaultValue: { summary: "page" } },
    },
    snap: {
      control: "inline-radio",
      options: [false, "start", "center"],
      description: "Onde o item para ao soltar o gesto.",
      table: { defaultValue: { summary: "false" } },
    },
    centerActive: {
      control: "boolean",
      description: "O item marcado e o clicado vão para o centro.",
      table: { defaultValue: { summary: "false" } },
    },
    bleed: {
      control: "boolean",
      description:
        "Corre até a borda da página (`--page-gutter` da `Page` e do `Container`). Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "false" } },
    },
    gap: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg"],
      description: "Espaço entre os itens, da escala. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "sm" } },
    },
    value: { control: false, description: "Item marcado (controlado)." },
    defaultValue: { control: "text", description: "Item marcado no início (não controlado)." },
    onValueChange: { control: false, description: "Chamado com o valor do item marcado." },
    classNames: { control: "object", description: "Classes por parte (`scrollRowParts`)." },
    slotProps: { control: false, description: "Props das setas (`scrollButton`)." },
    slots: { control: false, description: "Troca o desenho das setas (`scrollButton`)." },
    children: { control: false, description: "Os itens: cada filho direto é um item." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Fileira que rola na horizontal (chips, avatares, cards, capas), com setas nas pontas, gesto, esmaecimento e seleção opcional.",
      },
    },
  },
  render: (args: ScrollRowProps) => (
    <div className="max-w-xl">
      <ScrollRow {...args}>{chipsDeCategoria()}</ScrollRow>
    </div>
  ),
});

export const Playground = meta.story();

export const Capas = meta.story({
  name: "Capas com sangria e snap",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          'Cards de produto dentro de uma `Page`: `snap="start"` e `bleed={{ mobile: true }}` (no celular, a fileira corre até a borda da tela e o primeiro card segue alinhado ao título).',
      },
    },
  },
  render: () => (
    <Page title="Mais vendidos">
      <FileiraDeCapas />
    </Page>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` no `item` (função do estado: o marcado sobe um pouco) e no `scrollButton` (sombra maior), e `slotProps.scrollButton` para a seta `tonal` primária.",
      },
    },
  },
  args: {
    arrows: "always",
    centerActive: true,
    classNames: {
      item: ({ selected }) => (selected ? "-translate-y-0.5" : undefined),
      scrollButton: "shadow-md",
    },
    slotProps: { scrollButton: { variant: "tonal", color: "primary" } },
  },
});
