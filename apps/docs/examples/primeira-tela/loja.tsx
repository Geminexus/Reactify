import { type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { PackageIcon, ShoppingBasketIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
    ],
  },
];

export const brand = (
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
  return { path, linkRenderer };
}
