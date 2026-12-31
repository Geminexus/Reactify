import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Menubar, menubarParts, menubarStates } from "./menubar";

const menus = [
  {
    id: "arquivo",
    label: "Arquivo",
    actions: [{ id: "novo", label: "Novo pedido", onSelect: () => {} }],
  },
];

describePieceContract({
  name: "Menubar",
  slot: "menubar",
  parts: menubarParts,
  states: menubarStates,
  // Do Base UI, na barra: não são estado da peça do kit.
  internalAttrs: ["data-modal", "data-orientation", "data-has-submenu-open"],
  render: (probe) => (
    <Menubar
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      collapsed={false}
      menus={menus}
    />
  ),
});
