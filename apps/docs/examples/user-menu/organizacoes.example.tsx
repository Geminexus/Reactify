import { UserMenu, toast } from "@geminexus/reactify";
import { CheckIcon, PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

import { account, accountActions } from "./conta";

const stores = [
  { id: "aurora", name: "Loja Aurora" },
  { id: "serra", name: "Empório Serra Azul" },
  { id: "vila", name: "Mercearia Vila Rica" },
];

export default function SwitchStore() {
  const [current, setCurrent] = useState("aurora");
  const store = stores.find((item) => item.id === current)?.name ?? "";
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="flex min-h-96 w-full items-start justify-center">
      <UserMenu
        name={account.name}
        // A linha de apoio no lugar do e-mail: a loja em que a pessoa está.
        description={store}
        trigger="person"
        className="max-w-64"
        // Aqui o menu abre para baixo: o exemplo não está no rodapé de uma barra.
        slotProps={{ popup: { side: "bottom", align: "start" } }}
        sections={[
          {
            id: "stores",
            label: "Lojas",
            actions: [
              ...stores.map((item) => ({
                id: `store-${item.id}`,
                label: item.name,
                // A loja em uso leva o ✓; as outras, o ícone de loja.
                icon: item.id === current ? <CheckIcon aria-hidden /> : <StoreIcon aria-hidden />,
                onSelect: () => {
                  setCurrent(item.id);
                  toast(`Agora você está em ${item.name}`);
                },
              })),
              {
                id: "new-store",
                label: "Nova loja",
                icon: <PlusIcon aria-hidden />,
                href: "#nova-loja",
              },
            ],
          },
        ]}
        actions={accountActions.filter((action) => ["profile", "sign-out"].includes(action.id))}
      />
    </div>
  );
}
