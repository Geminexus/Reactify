import type { StatsItem } from "@geminexus/reactify";

// Os números da loja, uma vez só: os exemplos mostram a mesma faixa.
export const numerosDaLoja: StatsItem[] = [
  { id: "pedidos", value: 12480, label: "pedidos entregues", suffix: "+" },
  { id: "prazo", value: 0.984, format: "percent", label: "entregas no prazo" },
  {
    id: "avaliacao",
    value: 4.9,
    format: "decimal",
    fractionDigits: 1,
    label: "de avaliação",
    suffix: "/5",
  },
  { id: "lojas", value: 320, label: "lojas na plataforma" },
];
