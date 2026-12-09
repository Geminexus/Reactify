import { afterEach, vi } from "vitest";

import { describePieceContract } from "../../../test/piece-contract";
import { stubMatchMedia } from "../../../test/match-media";
import { AppShell } from "../app-shell/app-shell";
import { Drawer } from "../drawer/drawer";
import { AppBar, appBarParts, appBarStates } from "./app-bar";

afterEach(() => vi.unstubAllGlobals());

describePieceContract({
  name: "AppBar",
  slot: "app-bar",
  parts: appBarParts,
  states: appBarStates,
  // O título em texto corta pelo `TruncatedText`: a guarda dele o cobre.
  subpieceSlots: ["truncated-text", "app-shell", "drawer"],
  render: (probe) => {
    // Celular: o botão de menu aparece (a casca tem drawer `start`).
    stubMatchMedia(false);
    return (
      <AppShell start={<Drawer label="Navegação" />}>
        <AppBar
          {...probe}
          brand="Acme"
          title="Pedidos"
          actions={<button type="button">Conta</button>}
          endButton={<button type="button">Filtros</button>}
        >
          <input aria-label="Buscar pedidos" />
        </AppBar>
      </AppShell>
    );
  },
  extra: [() => <AppBar variant="floating" title={<strong>Clientes</strong>} />],
});
