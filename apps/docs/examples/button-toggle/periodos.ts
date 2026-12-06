import type { ButtonToggleItem } from "@geminexus/reactify";

export const periodos: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual." },
];

/** Faturamento de cada período, em reais. */
export const faturamento: Record<string, { total: number; pedidos: number }> = {
  "7": { total: 18_420.5, pedidos: 64 },
  "30": { total: 81_937.2, pedidos: 287 },
  "90": { total: 236_110.9, pedidos: 842 },
};
