import { NotebookPenIcon } from "lucide-react";

import { Testimonial } from "@geminexus/reactify/components/marketing/testimonial/testimonial";
import { Grid } from "@geminexus/reactify/components/shell/grid/grid";
import preview from "../../.storybook/preview";

const testimonials = [
  {
    quote:
      "Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
];

const logo = (
  <span className="text-ui font-semibold whitespace-nowrap">
    <NotebookPenIcon aria-hidden className="me-1.5 inline size-5 align-[-0.3em]" />
    Papelaria Modelo
  </span>
);

const meta = preview.meta({
  title: "Apresentação/Testimonial",
  component: Testimonial,
  args: {
    quote: testimonials[0].quote,
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
    variant: "outlined",
    size: "md",
  },
  argTypes: {
    quote: { control: "text", description: "O que a pessoa disse, sem as aspas." },
    name: { control: "text", description: "Quem disse." },
    role: { control: "text", description: "O cargo e a empresa." },
    avatar: { control: "text", description: "A foto de quem disse; sem ela, as iniciais." },
    rating: {
      control: { type: "number", min: 0, max: 5, step: 0.5 },
      description: "A nota, de 0 a 5, em estrelas acima da citação.",
    },
    logo: { control: false, description: "A marca da empresa, na ponta da linha do autor." },
    variant: {
      control: "inline-radio",
      options: ["plain", "outlined", "tonal"],
      description: "Sem moldura, com fio ou com fundo suave.",
      table: { defaultValue: { summary: "outlined" } },
    },
    size: {
      control: "inline-radio",
      options: ["md", "lg"],
      description: "O tamanho da citação.",
      table: { defaultValue: { summary: "md" } },
    },
    classNames: { control: false, description: "Classes por parte (`testimonialParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Depoimento de um cliente: a citação, quem disse e, se quiser, a nota em estrelas e a marca da empresa.",
      },
    },
  },
  render: (args) => (
    <div className="w-md max-w-full">
      <Testimonial {...args} />
    </div>
  ),
});

export const Playground = meta.story({});

const variants = ["outlined", "tonal", "plain"] as const;
const sizes = ["md", "lg"] as const;

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "Os três `variant` nos dois `size`, com nota e marca.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-x-8 gap-y-10">
      {sizes.flatMap((size) =>
        variants.map((variant) => (
          <section key={`${variant}-${size}`} className="flex min-w-0 flex-col gap-3">
            <code className="font-mono text-meta text-muted-foreground">
              {variant} · {size}
            </code>
            <Testimonial {...testimonials[1]} variant={variant} size={size} logo={logo} />
          </section>
        )),
      )}
    </div>
  ),
});

export const Mural = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Numa `Grid`, os cartões da linha têm a mesma altura e o autor fica na base, com citações de tamanhos diferentes.",
      },
    },
  },
  render: () => (
    <Grid minItemWidth={17} maxColumns={3} className="w-full">
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} />
      ))}
    </Grid>
  ),
});

export const Destaque = meta.story({
  args: { variant: "plain", size: "lg", logo },
  parameters: {
    docs: {
      description: {
        story: '`size="lg"` com `variant="plain"`: o depoimento único de uma seção, com a marca.',
      },
    },
  },
  render: (args) => (
    <div className="w-2xl max-w-full">
      <Testimonial {...args} />
    </div>
  ),
});

export const SoOEssencial = meta.story({
  name: "Só citação e nome",
  args: { role: undefined, rating: undefined, quote: "Recomendo." },
});

export const TextoLongo = meta.story({
  name: "Texto longo",
  args: {
    logo,
    name: "Maria Fernanda de Albuquerque Vasconcelos",
    role: "Coordenadora de planejamento financeiro e compras, Distribuidora Atacadista Serra Azul",
    quote:
      "Antes, cada loja mandava a planilha de vendas na sexta-feira e eu passava o fim de semana juntando tudo para descobrir o que comprar. Hoje abro o relatório de giro na segunda de manhã, vejo o que está acabando em cada depósito e faço o pedido ao fornecedor antes do almoço. Em seis meses, reduzimos a ruptura de estoque pela metade.",
  },
  parameters: {
    docs: {
      description: {
        story: "Nome, cargo e citação longos, com a marca: a linha do autor não estoura o cartão.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: TextoLongo.input.args,
  parameters: { layout: "padded" },
});

export const Customizado = meta.story({
  args: {
    variant: "plain",
    classNames: {
      quote: "border-s-2 border-primary ps-4 text-title font-normal italic",
      avatar: "ring-2 ring-primary ring-offset-2 ring-offset-background",
      name: "text-primary",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`testimonialParts`): a citação em itálico com um fio à esquerda, a foto com anel e o nome na cor primária.",
      },
    },
  },
});
