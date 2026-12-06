import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function MenuSempre() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // No desktop, o botão esconde e mostra a drawer permanente.
            <AppBar menuButton="always" brand={<Marca />} actions={<AcoesDaBarra />} />
          }
          start={<Drawer footer={<Conta />} />}
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
