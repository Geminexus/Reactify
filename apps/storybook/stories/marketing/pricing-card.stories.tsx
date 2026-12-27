import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  PricingCard,
  type PricingFeature,
} from "@geminexus/reactify/components/marketing/pricing-card/pricing-card";
import { Grid } from "@geminexus/reactify/components/shell/grid/grid";
import preview from "../../.storybook/preview";

const features: (string | PricingFeature)[] = [
  "3 lojas",
  "Pedidos ilimitados",
  "10 usuários",
  "Conciliação de faturas",
  { label: "Relatórios por e-mail", included: false },
];

const subscribe = (
  <Button variant="flat" color="primary" block>
    Testar 14 dias grátis
  </Button>
);

const meta = preview.meta({
  title: "Apresentação/PricingCard",
  component: PricingCard,
  args: {
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    price: 129,
    period: "/mês",
    features,
    action: subscribe,
    featured: false,
    headingLevel: 3,
  },
  argTypes: {
    name: { control: "text", description: "O nome do plano." },
    description: { control: "text", description: "Para quem ele serve, em uma frase." },
    price: {
      control: "number",
      description:
        "O preço: um número (na moeda do `KitProvider`; 0 mostra `messages.pricingFree`) ou um texto próprio.",
    },
    period: { control: "text", description: "O período do preço. Só com preço maior que 0." },
    previousPrice: { control: "number", description: "O preço cheio, riscado ao lado do atual." },
    features: {
      control: "object",
      description: "O que o plano inclui: textos, ou itens com `included: false`.",
    },
    action: { control: false, description: "O botão do plano." },
    footnote: { control: "text", description: "Texto pequeno no fim." },
    featured: {
      control: "boolean",
      description: "O plano recomendado: fio primário e selo. Um texto troca o selo.",
      table: { defaultValue: { summary: "false" } },
    },
    children: { control: false, description: "Conteúdo livre entre o botão e a lista." },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3, 4, 5, 6],
      description: "O nível do nome do plano.",
      table: { defaultValue: { summary: "3" } },
    },
    classNames: { control: false, description: "Classes por parte (`pricingCardParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Um plano numa tabela de preços: nome, para quem serve, preço na moeda do app, o botão e a lista do que inclui.",
      },
    },
  },
  render: (args) => (
    <div className="w-80 max-w-full pt-3">
      <PricingCard {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // O preço redondo sai na moeda do provider, sem os centavos.
    await expect(canvas.getByText(/R\$\s129$/)).toBeVisible();
    // O item fora do plano avisa o leitor de tela, além da cor.
    await expect(canvas.getByText(/Não inclui:/)).toBeInTheDocument();
  },
});

const plans = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    price: 49,
    features: [
      "1 loja",
      "Até 500 pedidos por mês",
      "2 usuários",
      { label: "Conciliação de faturas", included: false },
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    price: 129,
    featured: true,
    features,
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    price: 349,
    features: [
      "Lojas ilimitadas",
      "Pedidos ilimitados",
      "Usuários ilimitados",
      "Conciliação de faturas",
      "Relatórios por e-mail",
    ],
  },
];

const planGrid = (
  <Grid minItemWidth={16} maxColumns={3} className="w-full pt-3">
    {plans.map(({ id, ...plan }) => (
      <PricingCard
        key={id}
        {...plan}
        period="/mês"
        action={
          <Button variant={plan.featured ? "flat" : "outlined"} color="primary" block>
            {plan.featured ? "Testar 14 dias grátis" : "Começar"}
          </Button>
        }
      />
    ))}
  </Grid>
);

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Três planos numa `Grid`, o do meio com `featured`. Os cartões da linha têm a mesma altura.",
      },
    },
  },
  render: () => planGrid,
});

export const Estados = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Preço zero (`messages.pricingFree`), preço em texto, preço cheio riscado com selo próprio e nota, e preço com centavos.",
      },
    },
  },
  render: () => (
    <Grid minItemWidth={15} className="w-full pt-3">
      <PricingCard
        name="Inicial"
        description="Para conhecer o sistema, sem prazo."
        price={0}
        period="/mês"
        features={["1 loja", "Até 50 pedidos por mês"]}
        action={
          <Button variant="outlined" color="primary" block>
            Criar conta grátis
          </Button>
        }
      />
      <PricingCard
        name="Sob medida"
        description="Para operações com integração própria."
        price="Sob consulta"
        features={["Tudo do plano Rede", "Integração com o seu ERP"]}
        action={
          <Button variant="outlined" color="primary" block>
            Falar com vendas
          </Button>
        }
      />
      <PricingCard
        name="Profissional"
        description="Para a loja que cresce."
        price={99}
        previousPrice={129}
        period="/mês"
        featured="Oferta de lançamento"
        features={["3 lojas", "Pedidos ilimitados"]}
        action={subscribe}
        footnote="Preço válido nos 12 primeiros meses."
      />
      <PricingCard
        name="Por usuário"
        description="Para equipes que mudam de tamanho."
        price={18.9}
        period="por usuário ao mês"
        features={["Usuários sob demanda", "Cobrança proporcional"]}
        action={
          <Button variant="outlined" color="primary" block>
            Começar
          </Button>
        }
      />
    </Grid>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: { story: "Em 390px a grade empilha os planos, um por linha." },
    },
  },
  render: () => planGrid,
});

export const Customizado = meta.story({
  args: {
    featured: "Recomendado",
    classNames: {
      badge: "left-1/2 -translate-x-1/2 uppercase tracking-wide",
      header: "items-center text-center",
      price: "justify-center",
      amount: "text-primary",
      featureIcon: "text-state-success-foreground",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`pricingCardParts`): o selo no meio e em versalete, o cabeçalho e o preço centrados, o valor na cor primária e os ícones da lista em verde.",
      },
    },
  },
});
