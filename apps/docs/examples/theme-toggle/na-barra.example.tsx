import { AppBar, Button, ThemeToggle } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";

import { Brand, OrdersPanel } from "./tela";

export default function ThemeToggleInAppBar() {
  return (
    <div className="h-full bg-background">
      <AppBar
        brand={<Brand />}
        title="Pedidos"
        actions={
          <>
            {/* Só o ícone, antes da ação principal: o tema não disputa com ela. */}
            <ThemeToggle />
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
      <OrdersPanel />
    </div>
  );
}
