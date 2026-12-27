import type { PricingCardProps } from "@geminexus/reactify";

type Plan = Pick<PricingCardProps, "description" | "features" | "featured"> & {
  id: string;
  name: string;
  /** O preço por mês, no plano mensal e no anual (por mês, cobrado de uma vez). */
  monthly: number;
  yearly: number;
  cta: string;
};

export const plans: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    monthly: 49,
    yearly: 39,
    cta: "Começar",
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
    monthly: 129,
    yearly: 99,
    cta: "Testar 14 dias grátis",
    featured: true,
    features: [
      "3 lojas",
      "Pedidos ilimitados",
      "10 usuários",
      "Conciliação de faturas",
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    monthly: 349,
    yearly: 279,
    cta: "Começar",
    features: [
      "Lojas ilimitadas",
      "Pedidos ilimitados",
      "Usuários ilimitados",
      "Conciliação de faturas",
      "Relatórios por e-mail",
    ],
  },
];
