import { Chip, Progress, UserMenu, useTheme } from "@geminexus/reactify";
import { MoonIcon, SunIcon } from "lucide-react";

import { account, accountActions } from "./conta";

export default function PlanAndTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="flex min-h-96 w-full items-start justify-center">
      <UserMenu
        name={account.name}
        email={account.email}
        color="primary"
        // Aqui o menu abre alinhado ao início: o exemplo fica no meio da tela.
        slotProps={{ popup: { align: "start" } }}
        sections={[
          {
            id: "appearance",
            actions: [
              {
                id: "theme",
                // O tema é uma ação como as outras: as setas chegam a ela.
                label: dark ? "Usar tema claro" : "Usar tema escuro",
                icon: dark ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />,
                onSelect: () => setTheme(dark ? "light" : "dark"),
              },
            ],
          },
        ]}
        actions={accountActions}
      >
        {/* O `children` fica entre a pessoa e as ações: o plano e o uso do mês.
          Não é item de menu; o que a pessoa aciona vai nas ações. */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-meta text-muted-foreground">Plano</span>
            <Chip variant="tonal" color="primary">
              Profissional
            </Chip>
          </div>
          <Progress value={62} label="Pedidos do mês" />
        </div>
      </UserMenu>
    </div>
  );
}
