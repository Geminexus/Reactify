import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function RailComMarca() {
  return (
    <AppDeExemplo inicial="/clientes">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // Recolhido, a marca vira o símbolo e o pé mostra só as iniciais.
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
