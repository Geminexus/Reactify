import { useMemo } from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import { useKit } from "../../../lib/kit-provider";
import { findActiveNavId, type NavConfig } from "./nav";

/**
 * Resolve a `nav` e o item ativo de uma peça de navegação (Drawer, BottomNav).
 * A `nav` é a própria ou a do `AppShell`. O `activeId` é o próprio; senão, o
 * do `AppShell` (só quando a peça usa a `nav` dele); senão o item cujo `href`
 * casa o `currentPath` do `KitProvider`. Com `useShellNav: false`, a peça
 * nunca lê a `nav` nem o `activeId` do shell.
 */
export function useNavActive(
  nav?: NavConfig,
  activeId?: string,
  { useShellNav = true }: { useShellNav?: boolean } = {},
): { nav: NavConfig | undefined; activeId: string | undefined } {
  const shell = useAppShell();
  const { currentPath } = useKit();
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
  return { nav: resolvedNav, activeId: activeId ?? shellActiveId ?? byPath };
}
