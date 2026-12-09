import { PackageIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { NavConfig } from "../nav/nav";
import { Drawer, drawerParts, drawerStates } from "./drawer";

const nav: NavConfig = [
  {
    id: "main",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <PackageIcon />, href: "/pedidos" },
      { id: "invoices", label: "Faturas", href: "/faturas" },
    ],
  },
];

const shared = {
  nav,
  activeId: "orders",
  label: "Navegação da loja",
  header: <span>Acme</span>,
  footer: <span>Versão 2</span>,
};

describePieceContract({
  name: "Drawer",
  slot: "drawer",
  parts: drawerParts,
  states: drawerStates,
  // A lista de navegação é a `NavList`, com guarda própria.
  subpieceSlots: ["nav-list"],
  // Marca do Base UI no painel da temporária (o popup do diálogo).
  internalAttrs: ["data-base-ui-focusable"],
  render: (probe) => <Drawer {...probe} {...shared} location="end" />,
  extra: [
    () => <Drawer {...shared} mode="rail" defaultOpen />,
    () => <Drawer {...shared} mode="temporary" defaultOpen />,
  ],
});
