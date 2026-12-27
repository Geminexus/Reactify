import { AppBar, AppShell, Drawer, ErrorPage } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao, telas } from "./loja";

// Dentro da casca, a tela de erro ocupa o `main`: a navegação segue à vista
// e a pessoa sai dali por ela. O endereço que o app não conhece cai no 404.
export default function InsideShell() {
  return (
    <AppDeExemplo inicial="/relatorios/2019">
      {(caminho) => (
        <AppShell nav={navegacao} appBar={<AppBar brand={<Marca />} />} start={<Drawer />}>
          {caminho in telas ? (
            <Tela caminho={caminho} />
          ) : (
            <ErrorPage
              status={404}
              description="O relatório de 2019 saiu do ar. Os pedidos daquele ano continuam na lista."
              actions={[{ label: "Ver os pedidos", href: "/pedidos" }]}
            />
          )}
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
