import { expect } from "storybook/test";
import {
  CakeSliceIcon,
  FlowerIcon,
  HammerIcon,
  MountainIcon,
  NotebookPenIcon,
  ShoppingBasketIcon,
} from "lucide-react";

import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Marquee } from "@geminexus/reactify/components/marketing/marquee/marquee";
import { Testimonial } from "@geminexus/reactify/components/marketing/testimonial/testimonial";
import preview from "../../.storybook/preview";

const brands = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
];

// Sem arquivo de imagem, a "marca" é um ícone e o nome.
const brandItems = brands.map((brand) => (
  <span
    key={brand.name}
    className="flex items-center gap-2 text-title whitespace-nowrap text-muted-foreground [&_svg]:size-5"
  >
    {brand.icon}
    {brand.name}
  </span>
));

const meta = preview.meta({
  title: "Apresentação/Marquee",
  component: Marquee,
  args: {
    children: brandItems,
    duration: 40,
    direction: "left",
    pauseOnHover: true,
    fade: true,
    gap: 3,
    "aria-label": "Lojas clientes",
  },
  argTypes: {
    children: { control: false, description: "Os itens da faixa." },
    duration: {
      control: { type: "number", min: 1, step: 5 },
      description: "Quanto uma volta completa leva, em segundos.",
      table: { defaultValue: { summary: "40" } },
    },
    direction: {
      control: "inline-radio",
      options: ["left", "right"],
      description: "Para onde a faixa anda.",
      table: { defaultValue: { summary: "left" } },
    },
    pauseOnHover: {
      control: "boolean",
      description: "Para enquanto o mouse ou o foco estão em cima.",
      table: { defaultValue: { summary: "true" } },
    },
    fade: {
      control: "boolean",
      description: "Esmaece as duas pontas.",
      table: { defaultValue: { summary: "true" } },
    },
    gap: {
      control: { type: "number", min: 0, step: 0.5 },
      description: "O espaço entre os itens, em rem.",
      table: { defaultValue: { summary: "3" } },
    },
    classNames: { control: false, description: "Classes por parte (`marqueeParts`)." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas, canvasElement }) => {
    // A lista é desenhada duas vezes; a cópia fica fora do leitor de tela e do Tab.
    const tracks = canvasElement.querySelectorAll('[data-slot="marquee-track"]');
    await expect(tracks).toHaveLength(2);
    await expect(tracks[1]).toHaveAttribute("aria-hidden", "true");
    await expect(tracks[1]).toHaveAttribute("inert");
    // Cada item é lido uma vez só.
    await expect(canvas.getAllByRole("listitem")).toHaveLength(brands.length);
  },
});

const categories = [
  "Papelaria",
  "Ferragens",
  "Moda",
  "Mercado",
  "Floricultura",
  "Confeitaria",
  "Pet shop",
  "Farmácia",
  "Livraria",
  "Brinquedos",
];

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Os dois sentidos, com e sem esmaecer as pontas, e tempos diferentes. A faixa de baixo não para no hover.",
      },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-8">
      <section className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">direction="left" · fade</code>
        <Marquee aria-label="Lojas clientes">{brandItems}</Marquee>
      </section>
      <section className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">
          direction="right" · duration=60 · gap=0.75
        </code>
        <Marquee direction="right" duration={60} gap={0.75} aria-label="Segmentos atendidos">
          {categories.map((category) => (
            <Chip key={category} variant="outlined">
              {category}
            </Chip>
          ))}
        </Marquee>
      </section>
      <section className="flex flex-col gap-3">
        <code className="font-mono text-meta text-muted-foreground">
          fade=false · pauseOnHover=false · duration=20
        </code>
        <Marquee
          fade={false}
          pauseOnHover={false}
          duration={20}
          className="rounded-lg bg-muted py-3"
          aria-label="Segmentos atendidos, de novo"
        >
          {categories.map((category) => (
            <span key={category} className="text-ui font-medium whitespace-nowrap">
              {category}
            </span>
          ))}
        </Marquee>
      </section>
    </div>
  ),
});

export const PoucosItens = meta.story({
  name: "Poucos itens",
  args: { children: brandItems.slice(0, 2) },
  parameters: {
    docs: {
      description: {
        story:
          "Com itens que não enchem a largura, cada cópia ocupa a faixa inteira e os itens se distribuem: o laço segue sem emenda.",
      },
    },
  },
});

export const ComCartoes = meta.story({
  name: "Com cartões",
  args: {
    duration: 60,
    gap: 1,
    "aria-label": "Depoimentos de clientes",
    children: [
      <Testimonial
        key="marina"
        className="w-80"
        quote="Fechamos o mês dois dias antes."
        name="Marina Duarte"
        role="Financeiro, Papelaria Modelo"
      />,
      <Testimonial
        key="otavio"
        className="w-80"
        quote="O aviso de estoque acabou com a venda de produto em falta."
        name="Otávio Lima"
        role="Dono, Casa das Ferragens"
      />,
      <Testimonial
        key="helena"
        className="w-80"
        quote="Treinei a equipe nova em uma manhã."
        name="Helena Prado"
        role="Gerente de operações, Empório Serra Azul"
      />,
    ],
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    gap: 0,
    className: "rounded-full border border-border bg-card py-2",
    classNames: {
      track: "divide-x divide-border",
      item: "px-6 text-primary [&_span]:text-primary",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`marqueeParts`): um fio entre os itens (`track`) e os itens na cor primária, com espaço próprio (`item`), numa cápsula.",
      },
    },
  },
});
