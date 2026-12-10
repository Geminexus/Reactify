import { PackageIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { NavConfig } from "../nav/nav";
import { BottomNav, bottomNavParts, bottomNavStates } from "./bottom-nav";

const nav: NavConfig = [
  {
    id: "main",
    items: [
      { id: "orders", label: "Pedidos", icon: <PackageIcon />, href: "/pedidos", mobile: true },
      { id: "off", label: "Faturas", href: "/faturas", mobile: true, disabled: "Sem permissão" },
      { type: "action", id: "scan", label: "Escanear", onSelect: () => {}, mobile: true },
      {
        type: "action",
        id: "export",
        label: "Exportar",
        onSelect: () => {},
        mobile: true,
        disabled: "Sem dados",
      },
      {
        id: "catalog",
        label: "Cadastros",
        mobile: true,
        children: [{ id: "products", label: "Produtos", href: "/produtos" }],
      },
    ],
  },
];

describePieceContract({
  name: "BottomNav",
  slot: "bottom-nav",
  parts: bottomNavParts,
  states: bottomNavStates,
  // A dica do motivo do desabilitado é o `Tooltip`, com guarda própria.
  subpieceSlots: ["tooltip"],
  // `data-label` alimenta o `::after` que reserva a largura do negrito.
  internalAttrs: ["data-label"],
  render: (probe) => <BottomNav nav={nav} activeId="orders" {...probe} />,
});
