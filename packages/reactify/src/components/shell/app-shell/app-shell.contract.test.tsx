import type { RefObject } from "react";
import { afterEach, vi } from "vitest";

import { describePieceContract } from "../../../test/piece-contract";
import { stubMatchMedia } from "../../../test/match-media";
import { AppShell, appShellParts, appShellStates } from "./app-shell";

afterEach(() => vi.unstubAllGlobals());

const regions = {
  appBar: <header>Acme</header>,
  start: <nav aria-label="Navegação">Pedidos</nav>,
  end: <aside>Filtros</aside>,
  footer: <p>Sincronizado</p>,
  mobileNav: <nav aria-label="Atalhos">Pedidos</nav>,
};

describePieceContract({
  name: "AppShell",
  slot: "app-shell",
  parts: appShellParts,
  states: appShellStates,
  render: (probe) => {
    // Celular com o documento rolando: a `mobileNav` aparece.
    stubMatchMedia(false);
    return (
      <AppShell
        {...probe}
        // A sonda tipa a `ref` como `HTMLElement`; a raiz da casca é uma `div`.
        ref={probe.ref as RefObject<HTMLDivElement | null>}
        {...regions}
        scroll="document"
      >
        <p>Lista de pedidos</p>
      </AppShell>
    );
  },
  extra: [
    () => (
      <AppShell {...regions} variant="inset" layout="drawerFirst">
        <p>Lista de pedidos</p>
      </AppShell>
    ),
  ],
});
