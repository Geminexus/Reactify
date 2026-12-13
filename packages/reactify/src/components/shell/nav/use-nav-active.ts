import { useMemo } from "react";

import { useAppShellBase } from "../app-shell/app-shell-context";
import { useCurrentPath } from "../../../lib/current-path";
import { findActiveNavId, type NavConfig, type NavItemPropsFn } from "./nav";

/**
 * Resolve a `nav` e o item ativo de uma peça de navegação (Drawer, BottomNav).
 * A `nav` é a própria ou a do `AppShell`. O `activeId` é o próprio; senão, o
 * do `AppShell` (só quando a peça usa a `nav` dele); senão o item cujo `href`
 * casa o `currentPath` do `KitProvider`. O `itemProps` é o próprio; senão, o
 * `navItemProps` do `AppShell` (só quando a peça usa a `nav` dele). Com
 * `useShellNav: false`, a peça nunca lê a `nav`, o `activeId` nem o
 * `navItemProps` do shell.
 */
export function useNavActive(
  nav?: NavConfig,
  activeId?: string,
  { useShellNav = true, itemProps }: { useShellNav?: boolean; itemProps?: NavItemPropsFn } = {},
): {
  nav: NavConfig | undefined;
  activeId: string | undefined;
  itemProps: NavItemPropsFn | undefined;
} {
  const shell = useAppShellBase();
  const currentPath = useCurrentPath();
  const fromShell = nav === undefined && useShellNav && shell !== null;
  const resolvedNav = nav ?? (fromShell ? (shell.nav ?? undefined) : undefined);
  const shellActiveId = fromShell ? shell.activeId : undefined;
  const byPath = useMemo(
    () =>
      resolvedNav !== undefined && currentPath !== undefined
        ? findActiveNavId(resolvedNav, currentPath)
        : undefined,
    [resolvedNav, currentPath],
  );
  return {
    nav: resolvedNav,
    activeId: activeId ?? shellActiveId ?? byPath,
    itemProps: itemProps ?? (fromShell ? shell.navItemProps : undefined),
  };
}
