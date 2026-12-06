// A casca da loja, cópia idêntica nas 5 receitas (cada exemplo só importa da
// própria pasta): mude todas juntas. Um teste do site compara as cópias.
import {
  AppBar,
  AppShell,
  BottomNav,
  Drawer,
  KitProvider,
  List,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  ChartColumnIcon,
  InboxIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBasketIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
// Clientes e Configurações ficam sem `mobile`: no celular, entram no "Mais"
// da barra de baixo, e os três de cima cabem com o rótulo inteiro.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "painel",
        label: "Painel",
        icon: <ChartColumnIcon aria-hidden />,
        href: "/painel",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      {
        id: "configuracoes",
        label: "Configurações",
        icon: <SettingsIcon aria-hidden />,
        href: "/configuracoes",
      },
    ],
  },
];

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
    Loja Aurora
  </span>
);

/**
 * No app, o caminho e o `<Link>` vêm do router (React Router, Next,
 * TanStack); aqui, um estado faz o papel dele.
 */
export function useFakeRouter(initialPath: string) {
  const [path, setPath] = useState(initialPath);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { path, navigate: setPath, linkRenderer };
}

/** A casca do app: provider, barra do topo, navegação lateral e a de baixo no celular. */
export function StoreShell({
  path,
  linkRenderer,
  children,
}: {
  path: string;
  linkRenderer: LinkRenderer;
  children: ReactNode;
}) {
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {children}
      </AppShell>
    </KitProvider>
  );
}

// As outras rotas do app, que esta receita não desenha.
const otherPages: Record<string, { title: string; empty: string; description: string }> = {
  "/painel": {
    title: "Painel",
    empty: "Painel sem vendas no período",
    description: "As vendas aparecem aqui assim que o primeiro pedido é pago.",
  },
  "/pedidos": {
    title: "Pedidos",
    empty: "Nenhum pedido esperando separação",
    description: "Os pedidos do período já foram separados e enviados.",
  },
  "/produtos": {
    title: "Produtos",
    empty: "Nenhum produto cadastrado",
    description: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
  "/clientes": {
    title: "Clientes",
    empty: "Nenhum cliente cadastrado",
    description: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/configuracoes": {
    title: "Configurações",
    empty: "Nada a configurar por aqui",
    description: "As preferências da loja ficam nesta página.",
  },
};

/** A página de uma rota que a receita não desenha: o título e o vazio dela. */
export function OtherPage({ path }: { path: string }) {
  const root = `/${path.split("/")[1] ?? ""}`;
  const page = otherPages[root] ?? otherPages["/painel"];
  return (
    <Page title={page.title}>
      <List
        label={page.title}
        items={[] as string[]}
        render={(name) => ({ id: name, title: name })}
        empty={{
          icon: <InboxIcon aria-hidden />,
          title: page.empty,
          description: page.description,
        }}
      />
    </Page>
  );
}
