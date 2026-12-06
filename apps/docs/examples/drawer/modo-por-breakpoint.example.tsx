import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function ModoPorBreakpoint() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar menuButton="always" actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              // Temporária no celular, rail no tablet e permanente a partir de 1280px.
              mode={{ base: "temporary", md: "rail", xl: "permanent" }}
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
