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
          { id: "products", label: "Produtos", href: "/produtos", count: 12 },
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
  internalSlots: [
    // Marcador da ação: a Drawer temporária o lê para fechar no clique.
    "nav-list-action",
    // O invólucro do grupo que abre (o `Collapsible` do primitivo, com o
    // prefixo da peça): o botão e o `submenu` são as partes visíveis.
    "nav-list-group",
  ],
  // A dica do motivo e do rail é o `Tooltip`, com guarda própria.
  subpieceSlots: ["tooltip"],
  // Chave do botão do grupo: a Drawer rail a usa para devolver o foco.
  internalAttrs: ["data-nav-id"],
  render: (probe) => <NavList nav={nav} activeId="orders" {...probe} />,
});
