import { ArrowRightIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Metric } from "@geminexus/reactify/components/data/metric/metric";
import { Hero } from "@geminexus/reactify/components/marketing/hero/hero";
import preview from "../../.storybook/preview";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

// A "captura do produto": um cartão do painel de vendas, com peças do kit.
const salesPanel = (
  <Card variant="outlined" className="w-full text-start shadow-lg">
    <Metric
      size="lg"
      label="Receita de hoje"
      value={5140}
      format="currency"
      delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
      sparkline={revenuePerDay}
    />
  </Card>
);

const actions = (
  <>
    <Button variant="flat" color="primary" size="lg" appendIcon={<ArrowRightIcon aria-hidden />}>
      Começar grátis
    </Button>
    <Button variant="outlined" size="lg">
      Ver demonstração
    </Button>
  </>
);

const meta = preview.meta({
  title: "Apresentação/Hero",
  component: Hero,
  args: {
    eyebrow: "Gestão para lojas",
    title: "Venda mais, com menos planilha",
    description:
      "Pedidos, estoque e faturas da sua loja num só lugar, do primeiro clique à entrega.",
    actions,
    note: "14 dias grátis. Sem cartão de crédito.",
    media: salesPanel,
    layout: "center",
    backdrop: "glow",
    width: "contained",
    headingLevel: 1,
  },
  argTypes: {
    eyebrow: { control: "text", description: "Selo ou rótulo acima do título." },
    title: { control: "text", description: "A promessa da página, em uma frase." },
    description: { control: "text", description: "Uma ou duas frases que explicam o título." },
    actions: { control: false, description: "As ações: a principal e, no máximo, uma secundária." },
    note: { control: "text", description: "Texto pequeno abaixo das ações." },
    media: { control: false, description: "A imagem, a captura do produto ou uma peça viva." },
    layout: {
      control: "inline-radio",
      options: ["center", "split"],
      description: "Texto centrado com a mídia embaixo, ou texto e mídia lado a lado.",
      table: { defaultValue: { summary: "center" } },
    },
    backdrop: {
      control: "inline-radio",
      options: ["none", "grid", "dots", "glow"],
      description: "O desenho de fundo, decorativo.",
      table: { defaultValue: { summary: "none" } },
    },
    width: {
      control: "inline-radio",
      options: ["full", "contained", "narrow"],
      description: "A largura do conteúdo (a do `Container`).",
      table: { defaultValue: { summary: "contained" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [1, 2, 3],
      description: "O nível do título.",
      table: { defaultValue: { summary: "1" } },
    },
    classNames: { control: false, description: "Classes por parte (`heroParts`)." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, com um desenho de fundo opcional.",
      },
    },
  },
});

export const Playground = meta.story({
  args: { classNames: { media: "max-w-2xl" } },
});

const backdrops = ["none", "grid", "dots", "glow"] as const;

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Os quatro `backdrop`, no `layout` centrado e sem mídia. O título desce para `h2`.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-4 p-4">
      {backdrops.map((backdrop) => (
        <Hero
          key={backdrop}
          headingLevel={2}
          backdrop={backdrop}
          eyebrow={`backdrop="${backdrop}"`}
          title={`O dia da loja numa tela (${backdrop})`}
          description="Receita, pedidos em separação e entregas atrasadas, sem trocar de aba."
          actions={
            <Button variant="flat" color="primary">
              Criar minha conta
            </Button>
          }
          className="rounded-xl border border-border"
          classNames={{ container: "py-12", title: "text-section" }}
        />
      ))}
    </div>
  ),
});

export const LadoALado = meta.story({
  name: "Lado a lado",
  args: { layout: "split", backdrop: "grid" },
  parameters: {
    docs: {
      description: {
        story:
          '`layout="split"`: texto e mídia lado a lado. Abaixo do breakpoint `lg` do contêiner (1024px), a mídia desce para baixo do texto.',
      },
    },
  },
});

export const SoTexto = meta.story({
  name: "Só texto",
  args: {
    media: undefined,
    note: undefined,
    backdrop: "none",
    width: "narrow",
    eyebrow: "Preços",
    title: "Um plano para cada fase da loja",
    description: "Comece de graça e mude de plano quando o volume pedir. Sem fidelidade.",
    actions: (
      <Button variant="flat" color="primary" size="lg">
        Comparar planos
      </Button>
    ),
  },
});

export const ComSelo = meta.story({
  name: "Com selo e texto longo",
  args: {
    backdrop: "dots",
    eyebrow: (
      <Chip variant="tonal" color="primary">
        Novo: conciliação de faturas
      </Chip>
    ),
    title:
      "Controle os pedidos, o estoque de cada depósito e as faturas de todas as lojas da rede sem abrir uma planilha",
    description:
      "Cada venda reserva o estoque, gera a fatura e abre a entrega sozinha. A equipe vê o próximo passo de cada pedido, o financeiro concilia os pagamentos em um clique e você acompanha a receita, a margem e o giro de cada loja em tempo real.",
    media: undefined,
  },
  parameters: {
    docs: {
      description: {
        story:
          "O `eyebrow` com um `Chip`, e título e descrição longos: o texto quebra equilibrado.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { layout: "split", backdrop: "glow" },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390px o `split` empilha (texto e depois a mídia), o título encolhe (é fluido) e as ações quebram a linha.",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    backdrop: "grid",
    media: undefined,
    classNames: {
      eyebrow: "rounded-full border border-primary/30 px-3 py-1",
      title: "text-primary",
      actions: "mt-6",
      note: "italic",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`heroParts`): o rótulo em cápsula, o título na cor primária, mais respiro antes das ações e a nota em itálico.",
      },
    },
  },
});
