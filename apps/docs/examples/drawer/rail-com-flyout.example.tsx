import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function RailComFlyout() {
  return (
    <AppDeExemplo inicial="/estoque/inventario/divergencias">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // O grupo abre ao lado; o grupo de dentro (Inventário, Transportadoras)
              // abre outro submenu, pela seta para a direita ou pelo hover.
              submenu="flyout"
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
