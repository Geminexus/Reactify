import { PackageIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { NavConfig } from "./nav";
import { NavList, navListParts, navListStates } from "./nav-list";

const nav: NavConfig = [
  {
    id: "main",
    label: "Operação",
    items: [
      { id: "orders", label: "Pedidos", icon: <PackageIcon />, href: "/pedidos", badge: 3 },
      { id: "off", label: "Faturas", href: "/faturas", disabled: "Sem permissão" },
      {
        id: "catalog",
        label: "Cadastros",
        children: [
          { id: "products", label: "Produtos", href: "/produtos" },
          { type: "action", id: "export", label: "Exportar", onSelect: () => {} },
        ],
      },
      { type: "action", id: "logout", label: "Sair", onSelect: () => {} },
    ],
  },
];

describePieceContract({
  name: "NavList",
  slot: "nav-list",
  parts: navListParts,
  states: navListStates,
  // Marcador da ação: a Drawer temporária o lê para fechar no clique.
  internalSlots: ["nav-list-action"],
  // Chave do botão do grupo: a Drawer rail a usa para devolver o foco.
  // `data-trigger-disabled` é do Tooltip (Base UI) no botão da ação.
  internalAttrs: ["data-nav-id", "data-trigger-disabled"],
  render: (probe) => <NavList nav={nav} activeId="orders" {...probe} />,
});
