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

import { comandos } from "./comandos";

const paginas = [
  { href: "/inicio", titulo: "Início", icone: <HouseIcon aria-hidden /> },
  { href: "/pedidos", titulo: "Pedidos", icone: <PackageIcon aria-hidden /> },
  { href: "/entregas", titulo: "Entregas", icone: <TruckIcon aria-hidden /> },
  { href: "/faturas", titulo: "Faturas", icone: <FileTextIcon aria-hidden /> },
];

export default function BuscaGlobal() {
  // A rota do app; no seu app, ela vem do router.
  const [caminho, setCaminho] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  // #region grupos
  const irPara: CommandGroupConfig = {
    id: "ir-para",
    label: "Ir para",
    items: paginas.map((pagina) => ({
      id: pagina.href,
      label: pagina.titulo,
      icon: pagina.icone,
      href: pagina.href,
      // A página aberta sai da lista: não há para onde ir.
      show: pagina.href !== caminho,
    })),
  };
  // #endregion
  const aberta = paginas.find((pagina) => pagina.href === caminho);
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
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
              groups={[irPara, ...comandos]}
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
          title={aberta?.titulo}
          description="Ctrl+K (⌘K no Mac) abre a busca de qualquer ponto."
        >
          <p className="text-meta text-muted-foreground">
            Rota: <code className="font-mono">{caminho}</code>
          </p>
        </Page>
      </div>
    </KitProvider>
  );
}
