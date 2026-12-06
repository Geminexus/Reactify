import { createContext, useContext } from "react";

import { ownValues } from "./kit-defaults-classes";
import { useHideClass, type HideValue } from "./responsive-classes";
import type { KitComponentName, KitDefaults } from "./kit-defaults";

/*
 * Os níveis de `KitDefaults` em vigor e o `hide` resolvido deles. Interno:
 * mora fora do `kit-defaults.tsx` para não sair pela raiz nem pelo subcaminho
 * público `lib/kit-defaults`.
 */

/** Do nível mais externo (os `defaults` do `KitProvider`) ao mais interno. */
export const KitDefaultsContext = createContext<readonly KitDefaults[]>([]);

/**
 * A classe do `hide` da peça: o da instância ou, sem ele, o do nível mais
 * interno que o define na chave do componente (a `global` não tem `hide`),
 * pelo escopo e o breakpoint de celular em vigor.
 */
export function useResolvedHide(
  component: KitComponentName,
  given: HideValue | undefined,
  levels: readonly KitDefaults[],
): string {
  const fromLevels = ownValues(levels, component, "hide").filter((value) => value !== undefined);
  const hide = given ?? (fromLevels.at(-1) as HideValue | undefined);
  return useHideClass(hide, `${component}.hide`);
}

/**
 * O `useResolvedHide` com os níveis do contexto, para a peça que aplica o
 * `hide` só em parte dos modos (a `Drawer` temporária não se esconde): ela
 * passa `hide: false` ao `useKitDefaults` e usa esta classe onde vale.
 */
export function useHideFromDefaults(component: KitComponentName, hide: HideValue | undefined) {
  return useResolvedHide(component, hide, useContext(KitDefaultsContext));
}
