import { Alert, AppBar, AppShell, ButtonToggle, Drawer, useOnline } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function Banner() {
  const online = useOnline();
  // O botão simula a queda; sem ele, `useOnline()` já acompanha a rede real.
  const [simulado, setSimulado] = useState(true);
  const semConexao = simulado || !online;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <span aria-hidden className="text-ui font-semibold">
          Conexão
        </span>
        <ButtonToggle
          label="Conexão"
          density="compact"
          mandatory
          value={[simulado ? "off" : "on"]}
          onValueChange={([proximo]) => proximo && setSimulado(proximo === "off")}
          items={[
            { value: "on", label: "Online" },
            { value: "off", label: "Sem conexão" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppDeExemplo inicial="/pedidos">
          {(caminho) => (
            <AppShell
              nav={navegacao}
              appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
              // O `Alert` anuncia o aviso; a caixa do banner some sem conteúdo.
              banner={
                semConexao ? (
                  <Alert
                    tone="warning"
                    density="compact"
                    rounded="none"
                    title="Você está sem conexão."
                  />
                ) : null
              }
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
