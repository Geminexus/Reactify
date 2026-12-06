import { AppBar, AppShell, ButtonToggle, Drawer, type AppShellVariant } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Acabamento() {
  const [variant, setVariant] = useState<AppShellVariant>("inset");
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <span aria-hidden className="text-ui font-semibold">
          Acabamento
        </span>
        <ButtonToggle
          label="Acabamento"
          density="compact"
          mandatory
          value={[variant]}
          onValueChange={([proximo]) => proximo && setVariant(proximo as AppShellVariant)}
          items={[
            { value: "flat", label: "flat" },
            { value: "inset", label: "inset" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/estoque">
          {(caminho) => (
            <AppShell
              variant={variant}
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              start={<Drawer footer={<Conta />} />}
            >
              <Tela caminho={caminho} />
            </AppShell>
          )}
        </AppDeExemplo>
      </div>
    </div>
  );
}
