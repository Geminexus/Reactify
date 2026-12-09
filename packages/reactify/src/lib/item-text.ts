import type { ReactNode } from "react";

import { warnOnce } from "./dev-warning";

/**
 * O texto de um rótulo `ReactNode`: ele mesmo, se é texto; senão o
 * `textValue`; senão `undefined`, com `console.error` em dev
 * ("<where>: rótulo que não é texto pede `textValue`"; sem `where`, sem aviso).
 */
export function textOf(
  label: ReactNode,
  textValue: string | undefined,
  where: string | undefined,
): string | undefined {
  if (typeof label === "string") return label;
  if (typeof label === "number") return String(label);
  // Lista só de texto e número (JSX `Pedidos {n}`): vira o texto juntado.
  if (
    Array.isArray(label) &&
    label.every((part) => typeof part === "string" || typeof part === "number")
  ) {
    return label.join("");
  }
  if (textValue !== undefined) return textValue;
  // Vazio (sem rótulo) não é erro de uso: não há texto a pedir.
  if (label === null || label === undefined || typeof label === "boolean") return undefined;
  // Sem `where`, só se quer o texto: quem chama avisa do seu jeito.
  if (where === undefined) return undefined;
  warnOnce(`${where}: rótulo que não é texto pede \`textValue\`.`);
  return undefined;
}
