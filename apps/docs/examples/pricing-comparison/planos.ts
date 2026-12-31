import type { PricingComparisonGroup, PricingComparisonPlan } from "@geminexus/reactify";

// O preço é obrigatório aqui: os mesmos planos alimentam os `PricingCard`.
type Plan = Omit<PricingComparisonPlan, "action" | "price"> & {
  price: number | string;
  cta: string;
};

export const plans: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    price: 49,
    period: "/mês",
    description: "Para quem está abrindo a primeira loja.",
    cta: "Começar",
  },
  {
    id: "profissional",
    name: "Profissional",
    price: 129,
    period: "/mês",
    description: "Para a loja que cresce e precisa de controle.",
    featured: true,
    cta: "Testar 14 dias grátis",
  },
  {
    id: "rede",
    name: "Rede",
    price: 349,
    period: "/mês",
    description: "Para redes com várias lojas e depósitos.",
    cta: "Começar",
  },
];

/** O quarto plano, para a tabela com mais colunas. */
export const enterprise: Plan = {
  id: "sob-medida",
  name: "Sob medida",
  price: "Sob consulta",
  description: "Para franquias e operações com integração própria.",
  cta: "Falar com vendas",
};

// Os valores usam a chave de cada plano; plano sem a chave conta como "não tem".
export const groups: PricingComparisonGroup[] = [
  {
    id: "pedidos",
    label: "Pedidos e estoque",
    features: [
      {
        label: "Lojas",
        values: {
          essencial: "1",
          profissional: "3",
          rede: "Ilimitadas",
          "sob-medida": "Ilimitadas",
        },
      },
      {
        label: "Pedidos por mês",
        values: {
          essencial: "Até 500",
          profissional: "Ilimitados",
          rede: "Ilimitados",
          "sob-medida": "Ilimitados",
        },
      },
      {
        label: "Estoque por depósito",
        hint: "Cada depósito tem o próprio saldo, e a transferência entre eles fica registrada.",
        values: { essencial: false, profissional: true, rede: true, "sob-medida": true },
      },
    ],
  },
  {
    id: "financeiro",
    label: "Financeiro",
    features: [
      {
        label: "Conciliação de faturas",
        hint: "Cruza os pedidos pagos com as faturas emitidas e aponta o que não bate.",
        values: { essencial: false, profissional: true, rede: true, "sob-medida": true },
      },
      {
        label: "Relatórios por e-mail",
        values: {
          essencial: false,
          profissional: "Semanal",
          rede: "Diário",
          "sob-medida": "Diário",
        },
      },
    ],
  },
  {
    id: "equipe",
    label: "Equipe e suporte",
    features: [
      {
        label: "Usuários",
        values: {
          essencial: "2",
          profissional: "10",
          rede: "Ilimitados",
          "sob-medida": "Ilimitados",
        },
      },
      {
        label: "Atendimento",
        values: {
          essencial: "E-mail",
          profissional: "E-mail e chat",
          rede: "Chat com prioridade",
          "sob-medida": "Gerente de conta",
        },
      },
      {
        label: "Integração com o sistema da transportadora",
        hint: "A etiqueta e o rastreio saem direto do pedido.",
        values: { rede: true, "sob-medida": true },
      },
    ],
  },
];
