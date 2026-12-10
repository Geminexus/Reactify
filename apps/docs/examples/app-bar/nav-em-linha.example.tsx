import { AppBar, AppShell, BottomNav } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Marca, Tela, navegacao } from "./loja";

export default function NavEmLinha() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // `nav` lê a navegação do AppShell; a marca leva ao início.
            <AppBar brand={<Marca />} brandHref="/inicio" nav actions={<AcoesDaBarra />} />
          }
          // No celular a fila some e a BottomNav cuida.
          mobileNav={<BottomNav />}
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
