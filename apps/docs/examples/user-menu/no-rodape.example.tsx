import {
  AppBar,
  AppShell,
  Drawer,
  KitProvider,
  Page,
  UserMenu,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import { HouseIcon, PackageIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { account, accountActions } from "./conta";

const navigation: NavConfig = [
  {
    id: "store",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon aria-hidden />, href: "/inicio" },
      { id: "orders", label: "Pedidos", icon: <PackageIcon aria-hidden />, href: "/pedidos" },
      { id: "customers", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
    ],
  },
];

export default function AccountInDrawerFooter() {
  // No app de verdade, o caminho vem do router; aqui, um estado faz o papel dele.
  const [path, setPath] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          if (href.startsWith("/")) setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={navigation}
        appBar={<AppBar title="Loja Aurora" />}
        start={
          <Drawer
            mode="rail"
            header={({ collapsed }) => (
              <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
                <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
                {collapsed ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
              </span>
            )}
            // #region rodape
            // No pé da barra lateral, a pessoa inteira é o gatilho; no rail
            // recolhido, `collapsed` deixa só o avatar. O menu abre para cima.
            footer={({ collapsed }) => (
              <UserMenu
                trigger="person"
                collapsed={collapsed}
                size="sm"
                name={account.name}
                email={account.email}
                actions={accountActions}
              />
            )}
            // #endregion
          />
        }
      >
        <Page title="Pedidos">
          <p className="text-body text-muted-foreground">
            Passe o mouse (ou o foco) na barra lateral: ela expande e o pé mostra o nome e o e-mail.
            Clique na conta para abrir o menu.
          </p>
        </Page>
      </AppShell>
    </KitProvider>
  );
}
