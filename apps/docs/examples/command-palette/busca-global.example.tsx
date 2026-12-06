import {
  AppBar,
  Button,
  CommandPalette,
  KitProvider,
  Page,
  type CommandGroupConfig,
  type LinkRenderer,
} from "@geminexus/reactify";
import {
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  SearchIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react";
import { useCallback, useState } from "react";

import { commands } from "./comandos";

const pages = [
  { href: "/inicio", title: "Início", icon: <HouseIcon aria-hidden /> },
  { href: "/pedidos", title: "Pedidos", icon: <PackageIcon aria-hidden /> },
  { href: "/entregas", title: "Entregas", icon: <TruckIcon aria-hidden /> },
  { href: "/faturas", title: "Faturas", icon: <FileTextIcon aria-hidden /> },
];

export default function GlobalSearch() {
  // A rota do app; no seu app, ela vem do router.
  const [path, setPath] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  // #region grupos
  const goTo: CommandGroupConfig = {
    id: "ir-para",
    label: "Ir para",
    items: pages.map((page) => ({
      id: page.href,
      label: page.title,
      icon: page.icon,
      href: page.href,
      // A página aberta sai da lista: não há para onde ir.
      show: page.href !== path,
    })),
  };
  // #endregion
  const current = pages.find((page) => page.href === path);
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex h-full flex-col">
        <AppBar
          brand={
            <span className="flex items-center gap-2 text-ui font-semibold">
              <StoreIcon aria-hidden className="size-5 text-primary" />
              Loja Aurora
            </span>
          }
          actions={
            // #region palette
            <CommandPalette
              groups={[goTo, ...commands]}
              trigger={
                <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
                  Buscar
                </Button>
              }
            />
            // #endregion
          }
        />
        <Page
          title={current?.title}
          description="Ctrl+K (⌘K no Mac) abre a busca de qualquer ponto."
        >
          <p className="text-meta text-muted-foreground">
            Rota: <code className="font-mono">{path}</code>
          </p>
        </Page>
      </div>
    </KitProvider>
  );
}
