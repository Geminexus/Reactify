import {
  AppBar,
  AppShell,
  BottomNav,
  ButtonToggle,
  Drawer,
  type KitBreakpoint,
} from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Celular() {
  const [breakpoint, setBreakpoint] = useState<KitBreakpoint>("md");
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2">
        <code aria-hidden className="font-mono text-meta font-semibold">
          mobileBreakpoint
        </code>
        <ButtonToggle
          label="mobileBreakpoint"
          density="compact"
          mandatory
          value={[breakpoint]}
          onValueChange={([proximo]) => proximo && setBreakpoint(proximo as KitBreakpoint)}
          items={(["md", "lg", "xl"] as const).map((value) => ({ value, label: value }))}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/entregas">
          {(caminho) => (
            <AppShell
              mobileBreakpoint={breakpoint}
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              start={<Drawer footer={<Conta />} />}
              // Só aparece abaixo do `mobileBreakpoint`, com os links `mobile: true`.
              mobileNav={<BottomNav />}
            >
              <Tela caminho={caminho} />
            </AppShell>
          )}
        </AppDeExemplo>
      </div>
    </div>
  );
}
