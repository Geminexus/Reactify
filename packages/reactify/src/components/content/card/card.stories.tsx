import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageOffIcon, PackageOpenIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { cn } from "../../../lib/utils";
import { Card, type CardVariant } from "./card";
import { ProductCard, ProductGrid, productImage, products } from "./product-card.fixtures";

const variants: CardVariant[] = ["outlined", "flat", "tonal"];

const summary = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
    <dt className="text-muted-foreground">Depósito</dt>
    <dd>Centro de distribuição Sul</dd>
    <dt className="text-muted-foreground">Em estoque</dt>
    <dd className="tabular-nums">1.248 unidades</dd>
    <dt className="text-muted-foreground">Valor</dt>
    <dd className="tabular-nums">R$ 86.420,00</dd>
  </dl>
);

const actions = (
  <>
    <Button variant="text">Ver movimentações</Button>
    <Button variant="flat" color="primary">
      Repor estoque
    </Button>
  </>
);

/**
 * Mídia encostada no padding do cartão: segue a regra do raio aninhado, o raio
 * do quadro menos o padding da densidade, com o `xs` como piso.
 */
const insetRadiusClass =
  "rounded-[max(var(--radius-xs),calc(var(--radius-xl)-var(--density-block-padding)))]";

const meta = {
  title: "Conteúdo/Card",
  component: Card,
  args: {
    variant: "outlined",
    density: "default",
    title: "Estoque de canecas",
    subtitle: "Atualizado há 2 horas",
    children: summary,
    actions,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: variants,
      description:
        "Superfície: `outlined` é a folha com fio; `flat`, a folha sem fio; `tonal`, o papel batido.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Espaçamento interno (escala de bloco).",
      table: { defaultValue: { summary: "default" } },
    },
    title: { control: "text", description: "Título do cartão." },
    subtitle: { control: "text", description: "Linha de apoio sob o título." },
    actions: { control: false, description: "Ações no rodapé, alinhadas ao fim." },
    children: { control: false, description: "Conteúdo." },
    className: { control: false, description: "Composição (a `Section` assenta com sombra)." },
  },
  parameters: {
    docs: {
      description: {
        component: `Superfície de quadro, com áreas de título, conteúdo e ações.

**Responsividade**
- O cartão não muda de layout por tela: ocupa a largura do contêiner, e as ações do rodapé quebram linha quando não cabem. Quem monta a grade decide as colunas (na story "Grade de produtos": uma coluna abaixo de 640px, duas a partir de 640px e três a partir de 1024px).

**Quando usar**
- Resumo de um recurso, grupo de campos, bloco de detalhe ao lado do conteúdo.
- Vitrine de itens com imagem (produtos, imóveis, cursos), em grade.

**Quando não usar**
- Para uma seção da página com título e ações no cabeçalho: use a \`Section\` (com \`variant="card"\`, ela desenha este cartão).
- Para item de lista clicável: use a \`List\`.
- Cartão dentro de cartão: separe por fio ou espaço.`,
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
};

export const Variantes: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {variants.map((variant) => (
        <Card key={variant} {...args} variant={variant} title={variant} />
      ))}
    </div>
  ),
};

export const Densidades: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <Card key={density} {...args} density={density} title={density} />
      ))}
    </div>
  ),
};

export const ComImagem: Story = {
  name: "Com imagem",
  parameters: {
    docs: {
      description: {
        story:
          "A mídia entra como conteúdo, depois do título. Encostada no padding, ela usa o raio do quadro menos o padding da densidade (`--density-block-padding`), com o raio `xs` como piso: `rounded-[max(var(--radius-xs),calc(var(--radius-xl)-var(--density-block-padding)))]`. A imagem é um `<img>` com `alt`, em `aspect-video` e `object-cover`.",
      },
    },
  },
  args: {
    title: "Luminária de mesa articulada",
    subtitle: "Iluminação · SKU LUM-0042",
    children: (
      <div className="flex flex-col gap-3">
        <img
          src={productImage("luminaria")}
          alt="Luminária de mesa com cúpula amarela"
          className={cn("aspect-video w-full object-cover", insetRadiusClass)}
        />
        <p className="text-ui text-pretty">
          Braço de alumínio com duas articulações e cúpula giratória. Lâmpada LED inclusa.
        </p>
        <span className="text-title">R$ 189,00</span>
      </div>
    ),
    actions: (
      <>
        <Button variant="text">Ver detalhes</Button>
        <Button variant="flat" color="primary">
          Adicionar ao pedido
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
};

export const TextoLongo: Story = {
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story:
          "Título e linha de apoio longos quebram linha (palavra sem espaço quebra em qualquer ponto); o texto do conteúdo segue a medida de leitura.",
      },
    },
  },
  args: {
    title:
      "Inventário trimestral do centro de distribuição Sul com conferência de lotes vencidos e avariados",
    subtitle:
      "Responsável: equipe de logística reversa · prazo de entrega do relatório em 15 de dezembro · código INV-2026-Q4-SUL-CONFERENCIA-COMPLETA",
    children: (
      <p className="max-w-[70ch] text-ui text-pretty">
        A contagem cobre os 14 corredores do depósito, incluindo a área de quarentena. Os lotes com
        validade abaixo de 30 dias saem para a lista de promoção; os avariados seguem para a
        devolução ao fornecedor, com foto e número da nota fiscal de entrada. A divergência acima de
        2% em qualquer corredor pede uma segunda contagem, feita por outra pessoa da equipe.
      </p>
    ),
    actions: (
      <>
        <Button variant="text">Baixar planilha de contagem</Button>
        <Button variant="outlined" color="neutral">
          Atribuir corredores
        </Button>
        <Button variant="flat" color="primary">
          Iniciar inventário
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-[28rem]">
      <Card {...args} />
    </div>
  ),
};

export const Vazio: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Sem itens, o cartão explica o que falta e oferece a ação que resolve, em vez de ficar em branco.",
      },
    },
  },
  args: {
    title: "Entregas de hoje",
    subtitle: undefined,
    children: (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <PackageOpenIcon aria-hidden className="size-8 text-muted-foreground" />
        <span className="text-ui text-foreground">Nenhuma entrega agendada para hoje.</span>
        <span className="max-w-[40ch] text-meta text-muted-foreground">
          As entregas aparecem aqui quando um pedido é faturado com data para hoje.
        </span>
      </div>
    ),
    actions: (
      <Button variant="outlined" color="neutral">
        Agendar entrega
      </Button>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
};

export const GradeDeProdutos: Story = {
  name: "Grade de produtos",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Muitos cartões em grade, cada um com a imagem de ponta a ponta no topo: uma coluna abaixo de 640px, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). As ações ficam no rodapé, alinhadas entre os cartões porque cada um estica até a altura da linha.",
      },
    },
  },
  render: (args) => <ProductGrid variant={args.variant} density={args.density} />,
};

export const MidiaNoTopo: Story = {
  name: "Mídia no topo",
  parameters: {
    docs: {
      description: {
        story:
          "A imagem vai de ponta a ponta no topo do cartão: margem negativa igual ao padding da densidade (`-mx-[var(--density-block-padding)] -mt-[var(--density-block-padding)]`) e o raio do quadro no topo (`rounded-t-xl`). O título vem depois, como heading do conteúdo, porque a área de título do cartão fica acima do conteúdo.",
      },
    },
  },
  render: (args) => (
    <div className="w-full max-w-80">
      <ProductCard product={products[0]} variant={args.variant} density={args.density} />
    </div>
  ),
};

export const SemImagem: Story = {
  name: "Sem imagem",
  parameters: {
    docs: {
      description: {
        story:
          "Produto ainda sem imagem: um quadro neutro no lugar da mídia, com a mesma proporção, para a grade não pular. O quadro é decorativo (`aria-hidden`); o aviso vai em texto.",
      },
    },
  },
  args: {
    title: "Porta-copos de cortiça (4 un.)",
    subtitle: "Cozinha · SKU COZ-0310",
    children: (
      <div className="flex flex-col gap-3">
        <div
          aria-hidden
          className={cn(
            "flex aspect-video items-center justify-center bg-linear-to-br from-secondary to-muted text-muted-foreground",
            insetRadiusClass,
          )}
        >
          <ImageOffIcon className="size-10" />
        </div>
        <p className="text-meta text-muted-foreground">Imagem ainda não cadastrada.</p>
        <span className="text-title">R$ 29,90</span>
      </div>
    ),
    actions: (
      <Button variant="outlined" color="neutral">
        Enviar imagem
      </Button>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-80">
      <Card {...args} />
    </div>
  ),
};

export const SoConteudo: Story = {
  name: "Só conteúdo",
  parameters: {
    docs: { description: { story: "Sem título nem ações, o cartão é só a superfície." } },
  },
  args: { title: undefined, subtitle: undefined, actions: undefined },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
};
