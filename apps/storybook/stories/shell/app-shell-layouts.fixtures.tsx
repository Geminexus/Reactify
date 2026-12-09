import { useState, type ReactNode } from "react";
import {
  BoxesIcon,
  ClipboardListIcon,
  FileTextIcon,
  PackageIcon,
  ShoppingCartIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

import {
  findActiveNavId,
  isNavAction,
  isNavChildGroup,
  isNavGroup,
  type NavConfig,
  type NavAction,
  type NavItem,
} from "@geminexus/reactify/components/shell/nav/nav";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import { KitProvider, type LinkRenderProps } from "@geminexus/reactify/lib/kit-provider";

/*
 * Peças genéricas das disposições A a F: navegação, logo, usuário e um
 * "roteador" de vitrine que troca a página aberta sem navegar de verdade.
 */

/** Navegação plana: três links no celular (`mobile`) e o resto em "Mais". */
export const flatNav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas", mobile: true },
    ],
  },
  {
    id: "operations",
    label: "Operação",
    items: [
      { id: "stock", label: "Estoque", icon: <BoxesIcon />, href: "/estoque" },
      { id: "deliveries", label: "Entregas", icon: <TruckIcon />, href: "/entregas" },
      { id: "tasks", label: "Tarefas", icon: <ClipboardListIcon />, href: "/tarefas" },
    ],
  },
];

/** Navegação com grupos, para os submenus (flyout e acordeão). */
export const groupedNav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos", badge: 3 },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
    ],
  },
  {
    id: "operations",
    label: "Operação",
    items: [
      {
        id: "catalog",
        label: "Cadastros",
        icon: <PackageIcon />,
        children: [
          { id: "products", label: "Produtos", href: "/produtos" },
          { id: "stock", label: "Estoque", href: "/estoque" },
        ],
      },
      {
        id: "deliveries",
        label: "Entregas",
        icon: <TruckIcon />,
        badge: 2,
        children: [
          { id: "on-route", label: "Em rota", href: "/em-rota" },
          { id: "late", label: "Atrasadas", href: "/atrasadas", badge: 2 },
        ],
      },
      { id: "tasks", label: "Tarefas", icon: <ClipboardListIcon />, href: "/tarefas" },
    ],
  },
];

interface Destination {
  id: string;
  label: ReactNode;
  textValue?: string;
  href: string;
  icon?: ReactNode;
}

function destinationsOf(item: NavItem): Destination[] {
  if (isNavAction(item)) return [];
  if (!isNavGroup(item)) return [item];
  // O grupo de dentro (terceiro nível) entra pelos links dele.
  return item.children
    .flatMap((child) => (isNavChildGroup(child) ? child.children : [child]))
    .filter((child): child is Exclude<typeof child, NavAction> => !isNavAction(child))
    .map((child) => ({ ...child, icon: item.icon }));
}

function destinationsIn(nav: NavConfig): Destination[] {
  return nav.flatMap((section) => section.items.flatMap(destinationsOf));
}

/** Marca neutra: um sinal na cor de marca e um nome fictício. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0" />
      Loja Centro
    </span>
  );
}

/** Usuário do rodapé da drawer: avatar, nome e e-mail. */
export function UserCard() {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-meta font-semibold"
      >
        AS
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-ui">Ana Souza</span>
        <span className="truncate text-meta text-muted-foreground">ana@lojacentro.example</span>
      </span>
    </span>
  );
}

/** O que o roteador de vitrine entrega a quem desenha: a página aberta. */
export interface RouteState {
  activeId: string;
  /** Rótulo da página aberta; vira o título da `Page`. */
  label: string;
}

/**
 * Roteador de vitrine: o `linkRenderer` troca o caminho aberto em vez de
 * navegar, e o `KitProvider` o recebe em `currentPath`, que marca o item
 * ativo da navegação. Dá o `activeId` e o rótulo a quem desenha o app.
 */
export function Routed({
  nav,
  initial = "orders",
  children,
}: {
  nav: NavConfig;
  initial?: string;
  children: (route: RouteState) => ReactNode;
}) {
  const destinations = destinationsIn(nav);
  const [path, setPath] = useState(
    () => destinations.find((item) => item.id === initial)?.href ?? "/",
  );
  const activeId = findActiveNavId(nav, path) ?? "";
  const active = destinations.find((item) => item.id === activeId);
  const renderLink = (href: string, content: ReactNode, linkProps: LinkRenderProps) => (
    <a
      href={href}
      {...linkProps}
      onClick={(event) => {
        // O `onClick` da peça (fechar a gaveta) roda antes.
        linkProps.onClick?.(event);
        event.preventDefault();
        setPath(href);
      }}
    >
      {content}
    </a>
  );
  return (
    <KitProvider linkRenderer={renderLink} currentPath={path}>
      {children({
        activeId,
        label: typeof active?.label === "string" ? active.label : (active?.textValue ?? ""),
      })}
    </KitProvider>
  );
}

/** Página simples da rota aberta: título e uma lista que faz o `main` rolar. */
export function RoutePage({ label }: { label: string }) {
  return (
    <Page title={label} description="Últimos 20 registros.">
      <ul className="flex flex-col">
        {Array.from({ length: 20 }, (_, index) => (
          <li
            key={index}
            className="flex items-center justify-between border-b border-border px-2 py-3 text-ui"
          >
            <span>Registro nº {1040 + index}</span>
            <span className="tabular-nums text-muted-foreground">R$ {(index + 1) * 37},00</span>
          </li>
        ))}
      </ul>
    </Page>
  );
}
