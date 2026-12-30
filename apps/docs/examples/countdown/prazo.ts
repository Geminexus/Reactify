import { useState } from "react";

export const second = 1000;
export const minute = 60 * second;
export const hour = 60 * minute;
export const day = 24 * hour;

/**
 * Uma data de mentira, `ahead` milissegundos à frente de quando a tela abriu,
 * fixa dali em diante: o exemplo nunca nasce vencido. No app, a data vem do
 * registro (o fim da promoção, a validade do código).
 */
export function useDeadline(ahead: number): number {
  const [deadline] = useState(() => Date.now() + ahead);
  return deadline;
}
