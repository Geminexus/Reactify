import { afterEach, vi } from "vitest";

import { describePieceContract } from "../../../test/piece-contract";
import { stubMatchMedia } from "../../../test/match-media";
import { AppShell } from "../app-shell/app-shell";
import { Drawer } from "../drawer/drawer";
import type { NavConfig } from "../nav/nav";
import { AppBar, appBarParts, appBarStates } from "./app-bar";

afterEach(() => vi.unstubAllGlobals());

// Link ativo, desabilitado com motivo, grupo e ação: os estados da fila.
const nav: NavConfig = [
  {
    id: "main",
    label: "Operação",
    items: [
      { id: "orders", label: "Pedidos", href: "/pedidos", badge: 3 },
      { id: "off", label: "Faturas", href: "/faturas", disabled: "Sem permissão" },
      {
        id: "catalog",
        label: "Cadastros",
        children: [{ id: "products", label: "Produtos", href: "/produtos" }],
      },
      { type: "action", id: "logout", label: "Sair", onSelect: () => {} },
    ],
  },
];

describePieceContract({
  name: "AppBar",
  slot: "app-bar",
  parts: appBarParts,
  states: appBarStates,
  // O título em texto corta pelo `TruncatedText`: a guarda dele o cobre.
  // A fila da `nav` mora numa `ScrollRow`: a guarda dela a cobre.
  subpieceSlots: ["truncated-text", "app-shell", "drawer", "scroll-row"],
  // Chave do botão do grupo da `nav` (o `NavFlyout` da navegação).
  internalAttrs: ["data-nav-id"],
  render: (probe) => {
    // Celular: o botão de menu aparece (a casca tem drawer `start`).
    stubMatchMedia(false);
    return (
      <AppShell start={<Drawer label="Navegação" />}>
        <AppBar
          {...probe}
          brand="Acme"
          brandHref="/"
          nav={nav}
          activeId="orders"
          slotProps={{ nav: { hide: false } }}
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
