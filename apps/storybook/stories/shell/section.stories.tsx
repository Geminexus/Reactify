import { expect } from "storybook/test";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Grid } from "@geminexus/reactify/components/shell/grid/grid";
import { Section } from "@geminexus/reactify/components/shell/section/section";
import preview from "../../.storybook/preview";

const orders = [
  { id: "4827", customer: "Empório Vida Plena", status: "Em transporte", total: "R$ 1.284,00" },
  { id: "4826", customer: "Livraria do Bairro", status: "Separado", total: "R$ 412,90" },
  { id: "4825", customer: "Café Aurora", status: "Entregue", total: "R$ 89,70" },
];

const orderCards = (
  <Grid minItemWidth={14}>
    {orders.map((order) => (
      <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
        <div className="flex items-baseline justify-between gap-3 text-ui">
          <span className="text-muted-foreground">{order.status}</span>
          <span className="font-semibold tabular-nums">{order.total}</span>
        </div>
      </Card>
    ))}
  </Grid>
);

const resources = [
  { title: "Pedidos num lugar só", text: "Loja, marketplace e balcão entram na mesma fila." },
  { title: "Estoque que avisa", text: "O alerta chega antes de o produto acabar." },
  { title: "Entrega rastreada", text: "O cliente acompanha cada etapa sem ligar." },
];

const resourceCards = (
  <Grid minItemWidth={14}>
    {resources.map((resource) => (
      <Card key={resource.title} title={resource.title}>
        <p className="text-body text-muted-foreground">{resource.text}</p>
      </Card>
    ))}
  </Grid>
);

const meta = preview.meta({
  title: "Cascas/Section",
  component: Section,
  args: {
    id: "pedidos-recentes",
    eyebrow: "Hoje",
    title: "Pedidos recentes",
    description: "Os três últimos pedidos da loja, do mais novo ao mais antigo.",
    actions: (
      <Button variant="text" color="primary" appendIcon={<ArrowRightIcon aria-hidden />}>
        Ver todos
      </Button>
    ),
    align: "start",
    tone: "plain",
    spacing: "lg",
    width: "contained",
    headingLevel: 2,
    children: orderCards,
  },
  argTypes: {
    eyebrow: { control: "text", description: "Rótulo curto acima do título." },
    title: { control: "text", description: "O título; sem ele, a seção não tem cabeçalho." },
    description: { control: "text", description: "Uma ou duas frases abaixo do título." },
    actions: { control: false, description: "Ações do cabeçalho." },
    children: { control: false, description: "O conteúdo da seção." },
    align: {
      control: "inline-radio",
      options: ["start", "center"],
      description: "O cabeçalho encostado no começo ou centrado.",
      table: { defaultValue: { summary: "start" } },
    },
    tone: {
      control: "inline-radio",
      options: ["plain", "muted", "inverse"],
      description: "O fundo: o da página, a faixa suave ou a faixa invertida.",
      table: { defaultValue: { summary: "plain" } },
    },
    spacing: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg"],
      description: "O respiro em cima e embaixo.",
      table: { defaultValue: { summary: "lg" } },
    },
    width: {
      control: "inline-radio",
      options: ["full", "contained", "narrow"],
      description: "A largura do conteúdo (a do `Container`).",
      table: { defaultValue: { summary: "contained" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [1, 2, 3, 4, 5, 6],
      description: "O nível do título.",
      table: { defaultValue: { summary: "2" } },
    },
    id: {
      control: "text",
      description: "Com `id` e `title`, a seção leva o título como nome (`aria-labelledby`).",
    },
    classNames: { control: false, description: "Classes por parte (`sectionParts`)." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Uma faixa de página: rótulo, título, descrição, ações e o conteúdo, com o respiro vertical e a largura certos.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // Com `id`, a seção é uma região com o nome do título.
    const region = canvas.getByRole("region", { name: "Pedidos recentes" });
    await expect(region).toHaveAttribute("data-tone", "plain");
    await expect(canvas.getByRole("heading", { level: 2, name: "Pedidos recentes" })).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Os três tons empilhados, como numa página: `plain`, `muted` e `inverse`. Cada faixa troca os papéis de cor só dentro dela.",
      },
    },
  },
  render: () => (
    <div>
      {(["plain", "muted", "inverse"] as const).map((tone) => (
        <Section
          key={tone}
          tone={tone}
          spacing="md"
          eyebrow={tone}
          title={`Tudo o que a loja precisa (${tone})`}
          description="Pedidos, estoque e entregas na mesma tela, do balcão ao depósito."
          actions={
            <Button variant="flat" color="primary">
              Criar conta
            </Button>
          }
        />
      ))}
    </div>
  ),
});

export const CabecalhoCentrado = meta.story({
  name: "Cabeçalho centrado",
  args: {
    id: "recursos",
    eyebrow: "Recursos",
    title: "Tudo o que a loja precisa, sem planilha",
    description: "Pedidos, estoque e entregas na mesma tela, do balcão ao depósito.",
    actions: undefined,
    align: "center",
    tone: "muted",
    children: resourceCards,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`align="center"` centra rótulo, título, descrição e ações; o conteúdo segue na largura toda.',
      },
    },
  },
});

export const ChamadaFinal = meta.story({
  name: "Chamada final",
  args: {
    id: "comecar",
    eyebrow: undefined,
    title: "Comece a vender hoje",
    description: "Crie a conta em dois minutos e cadastre os primeiros produtos sem pagar nada.",
    align: "center",
    tone: "inverse",
    children: undefined,
    actions: (
      <>
        <Button variant="flat" color="primary" size="lg">
          Criar conta grátis
        </Button>
        <Button variant="outlined" size="lg">
          Falar com vendas
        </Button>
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          '`tone="inverse"` fecha a página: faixa escura no tema claro e clara no escuro, com os botões no centro.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Comece a vender hoje" })).toHaveAttribute(
      "data-tone",
      "inverse",
    );
    await expect(canvas.getByRole("button", { name: "Criar conta grátis" })).toBeVisible();
  },
});

export const SemCabecalho = meta.story({
  name: "Sem cabeçalho",
  args: {
    eyebrow: undefined,
    title: undefined,
    description: undefined,
    actions: undefined,
    spacing: "sm",
  },
  parameters: {
    docs: {
      description: {
        story: "Sem título, rótulo, descrição nem ações, a seção é só a faixa com o conteúdo.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot="section-header"]')).toBeNull();
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de `md` (768px, medidos na própria seção), as ações descem para baixo do texto e o respiro vertical diminui.",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    classNames: {
      eyebrow: "tracking-widest uppercase",
      title: "text-primary",
      header: "border-b border-border pb-6",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`sectionParts`): o rótulo em versalete, o título no tom primário e um fio abaixo do cabeçalho.",
      },
    },
  },
});
