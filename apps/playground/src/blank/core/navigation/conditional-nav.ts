import type { NavItem, NavSection } from "@geminexus/reactify";

/**
 * Item da navegação com condição: `when` decide, pelo contexto do app (a
 * sessão, por exemplo), se ele aparece. Sem `when`, aparece sempre.
 */
export type ConditionalNavItem<Context> = NavItem & { when?: (context: Context) => boolean };

/** Seção da navegação com itens condicionais. */
export interface ConditionalNavSection<Context> extends Omit<NavSection, "items"> {
  items: ReadonlyArray<ConditionalNavItem<Context>>;
}

/**
 * A `NavConfig` do kit com só os itens que passam na condição. Seção que fica
 * sem item sai também.
 */
export function resolveNav<Context>(
  sections: ReadonlyArray<ConditionalNavSection<Context>>,
  context: Context,
): NavSection[] {
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.when?.(context) ?? true),
    }))
    .filter((section) => section.items.length > 0);
}
