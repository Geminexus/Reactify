import { AppBar, AppShell, BottomNav, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function MaisNaCasca() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
          start={<Drawer footer={<Conta />} />}
          // Estoque e Faturas não são `mobile`: ficam no "Mais", que abre a drawer.
          mobileNav={<BottomNav />}
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
