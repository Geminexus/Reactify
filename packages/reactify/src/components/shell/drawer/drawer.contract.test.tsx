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
  // O título da folha temporária só para o leitor de tela (o `SheetTitle` do
  // primitivo, com o prefixo da peça): não é parte visível.
  internalSlots: [
    "drawer-title",
    // O portal da folha temporária (o `Sheet` do primitivo `legacy`, R10).
    "sheet-portal",
  ],
  // A lista de navegação é a `NavList`, com guarda própria.
  subpieceSlots: ["nav-list"],
  render: (probe) => <Drawer {...probe} {...shared} location="end" />,
  extra: [
    () => <Drawer {...shared} mode="rail" defaultOpen />,
    () => <Drawer {...shared} mode="temporary" defaultOpen />,
  ],
});
