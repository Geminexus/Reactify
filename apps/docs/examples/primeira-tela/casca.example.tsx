import { AppBar, AppShell, BottomNav, Drawer, KitProvider, Page } from "@geminexus/reactify";

import { brand, nav, useFakeRouter } from "./loja";
import { pages } from "./pedidos";

export default function Shell() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  const page = pages[path] ?? pages["/pedidos"];
  return (
    // O provider uma vez, na raiz: o item ativo da navegação sai do `currentPath`.
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        // No celular, a drawer vira menu e os itens `mobile: true` descem para baixo.
        mobileNav={<BottomNav />}
      >
        <Page title={page.title} description={page.description} />
      </AppShell>
    </KitProvider>
  );
}
