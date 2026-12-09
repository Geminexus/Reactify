import type { ItemDomProps } from "./customization";
import { cn } from "./utils";

type Dict = Record<string, unknown>;

function isHandlerKey(key: string): boolean {
  return /^on[A-Z]/.test(key);
}

/**
 * Junta as props do kit às do `itemProps` do app, no elemento interativo de
 * um item: o kit vence nos atributos que ele põe; `className` e `style`
 * somam; os eventos encadeiam, o do kit primeiro (o `preventDefault` do
 * desabilitado age antes e o app vê o resultado). `undefined` do kit não
 * apaga o valor do app. As chaves de `owned` (o estado do item, como
 * `aria-current` e os `data-*` dos `States`) nunca vêm do app, mesmo quando o
 * kit não as põe. Interno: a navegação e as ações passam por aqui.
 */
export function mergeItemProps<K extends Dict>(
  kit: K,
  user: ItemDomProps | Dict | undefined,
  owned: readonly string[] = [],
): K & ItemDomProps {
  if (!user) return kit as K & ItemDomProps;
  const merged: Dict = { ...user };
  for (const key of owned) delete merged[key];
  for (const [key, value] of Object.entries(kit)) {
    const mine = (user as Dict)[key];
    if (value === undefined) continue;
    if (key === "className") merged.className = cn(value as string, mine as string | undefined);
    else if (key === "style") merged.style = { ...(mine as object), ...(value as object) };
    else if (isHandlerKey(key) && typeof value === "function" && typeof mine === "function") {
      merged[key] = (...args: unknown[]) => {
        (value as (...a: unknown[]) => void)(...args);
        (mine as (...a: unknown[]) => void)(...args);
      };
    } else merged[key] = value;
  }
  return merged as K & ItemDomProps;
}
