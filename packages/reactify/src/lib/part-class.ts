import { cn } from "./utils";

import type { ClassNameValue } from "./customization";

/**
 * Soma o valor de uma parte de `classNames` em várias camadas, da mais fraca
 * para a mais forte: só strings saem string (pelo `cn`); com função em
 * alguma camada, sai uma função que avalia cada camada com o estado.
 *
 * @internal
 */
export function mergePartClass(values: readonly unknown[]): ClassNameValue<unknown> {
  if (!values.some((value) => typeof value === "function")) {
    return cn(...values.filter((value): value is string => typeof value === "string"));
  }
  return (state) =>
    cn(...values.map((value) => (typeof value === "function" ? value(state) : value)));
}
