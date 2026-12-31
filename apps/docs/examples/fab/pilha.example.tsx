import { Fab, toast, type ActionConfig } from "@geminexus/reactify";
import { PackageIcon, PlusIcon, TruckIcon, UserPlusIcon } from "lucide-react";

import { PainelDePedidos } from "./painel";

const acoes: ActionConfig[] = [
  {
    id: "pedido",
    label: "Novo pedido",
    icon: <PackageIcon aria-hidden />,
    onSelect: () => toast.success("Pedido 1043 criado"),
  },
  {
    id: "cliente",
    label: "Novo cliente",
    icon: <UserPlusIcon aria-hidden />,
    href: "/clientes/novo",
  },
  {
    id: "entrega",
    label: "Agendar entrega",
    icon: <TruckIcon aria-hidden />,
    // O motivo aparece na própria ação.
    disabled: "Cadastre um endereço antes",
    onSelect: () => {},
  },
];

export default function Pilha() {
  return (
    <PainelDePedidos>
      <Fab
        anchor="container"
        icon={<PlusIcon aria-hidden />}
        label="Criar"
        actions={acoes}
        backdrop
      />
    </PainelDePedidos>
  );
}
