import { AppBar, Badge, Button, UserMenu } from "@geminexus/reactify";
import { BellIcon, StoreIcon } from "lucide-react";

import { account, accountActions } from "./conta";

export default function AccountInAppBar() {
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="min-h-96 w-full">
      <div className="overflow-hidden rounded-lg border border-border">
        <AppBar
          brand={
            <>
              <StoreIcon aria-hidden className="size-5 text-primary" />
              Loja Aurora
            </>
          }
          actions={
            <>
              <Badge
                content={3}
                offset={6}
                label={{ one: "# aviso novo", other: "# avisos novos" }}
              >
                <Button size="icon" variant="text" color="neutral" aria-label="Avisos">
                  <BellIcon aria-hidden />
                </Button>
              </Badge>
              {/* O avatar abre o menu da conta: a pessoa no topo e as ações embaixo. */}
              <UserMenu name={account.name} email={account.email} actions={accountActions} />
            </>
          }
        />
      </div>
    </div>
  );
}
