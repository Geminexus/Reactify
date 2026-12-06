import { NavList, type NavConfig } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon, TruckIcon, UsersIcon } from "lucide-react";

import { AppDeExemplo } from "./loja";

const navegacao: NavConfig = [
  {
    id: "vendas",
    label: "Vendas",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    id: "logistica",
    label: "Logística",
    items: [
      {
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: abre dentro do grupo, com um fio que liga os links a ele.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        href: "/estoque",
        disabled: "O inventário de dezembro está em andamento.",
      },
    ],
  },
];

export default function ListaDeNavegacao() {
  return (
    <AppDeExemplo inicial="/entregas/transportadoras/contratos">
      {() => (
        // A mesma navegação da Drawer, num painel próprio: o ativo sai do `currentPath`.
        <div className="w-64 rounded-lg border border-border bg-sidebar p-2">
          <NavList nav={navegacao} label="Navegação da loja" />
        </div>
      )}
    </AppDeExemplo>
  );
}
