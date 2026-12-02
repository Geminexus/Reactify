import { useState, type ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { useKit, type LinkRenderer } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { IconSlot } from "../../../lib/icon-slot";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "../../../primitives/sheet";

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  /** Contagem de pendências (aprovações, falhas novas); número tabular. */
  badge?: number;
}

export interface NavSection {
  id: string;
  /** Título do grupo na barra lateral; sem ele, o grupo não tem cabeçalho. */
  label?: string;
  items: ReadonlyArray<NavItem>;
}

export interface AppShellProps {
  /**
   * Grupos da navegação principal: barra lateral no desktop; no celular,
   * barra inferior (até cinco itens) ou menu lateral.
   */
  nav: ReadonlyArray<NavSection>;
  /** `id` do item da página aberta. */
  activeId: string;
  /** Marca do produto, no topo da barra lateral e da barra do celular. */
  brand?: ReactNode;
  /** Conta da pessoa (avatar, menu), no pé da barra lateral e no topo do celular. */
  user?: ReactNode;
  /** Nome acessível da navegação principal. */
  label?: string;
  /** A página aberta, na área de conteúdo. */
  children: ReactNode;
}

/** Até este número de itens, o celular usa a barra inferior; acima, o menu lateral. */
const BOTTOM_BAR_MAX_ITEMS = 5;

/**
 * Casca do app: navegação por config e a área de conteúdo. Os links vêm do
 * `KitProvider` (o router do app). No desktop
 * (a partir de `md`), barra lateral fixa com os grupos. No celular, com até
 * cinco itens, barra inferior ao alcance do polegar; com mais, um menu que abre
 * pela barra do topo.
 *
 * O item ativo não muda só de cor: ganha peso e se desloca para dentro na
 * barra lateral, e sobe com uma pastilha atrás do ícone na barra inferior.
 */
export function AppShell({ nav, activeId, brand, user, label, children }: AppShellProps) {
  const items = nav.flatMap((section) => section.items);
  const bottomBar = items.length <= BOTTOM_BAR_MAX_ITEMS;
  const { linkRenderer: renderLink, messages, icons } = useKit();
  const navLabel = label ?? messages.mainNavigation;
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastActiveId, setLastActiveId] = useState(activeId);

  // Mudou de página pelo menu: ele fecha (ajuste de estado no render).
  if (activeId !== lastActiveId) {
    setLastActiveId(activeId);
    setMenuOpen(false);
  }

  const sections = <SidebarSections nav={nav} activeId={activeId} renderLink={renderLink} />;

  return (
    <div data-slot="app-shell" className="flex min-h-dvh w-full flex-col bg-background md:flex-row">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 text-ui focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:focus-outline"
      >
        {messages.skipToContent}
      </a>

      {/* Desktop: barra lateral. */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
        {brand && <div className="flex h-14 items-center px-4">{brand}</div>}
        <nav
          aria-label={navLabel}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-2"
        >
          {sections}
        </nav>
        {user && <div className="border-t border-border p-2">{user}</div>}
      </aside>

      {/* Celular: barra do topo. */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background px-2 md:hidden">
        {!bottomBar && (
          <Button
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.openMenu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            {icons.menu}
          </Button>
        )}
        <div className={cn("flex min-w-0 flex-1 items-center", bottomBar && "pl-2")}>{brand}</div>
        {user && <div className="shrink-0">{user}</div>}
      </header>

      {!bottomBar && (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" showCloseButton={false} className="w-72 gap-0 bg-sidebar p-0">
            <div className="flex h-14 items-center justify-between gap-2 border-b border-border pr-2 pl-4">
              <SheetTitle className="min-w-0 text-title">{brand ?? messages.menu}</SheetTitle>
              <SheetClose
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.closeMenu}
                  >
                    {icons.close}
                  </Button>
                }
              />
            </div>
            <nav
              aria-label={navLabel}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-2"
              // Tocar num link fecha o menu, mesmo que a rota não mude.
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setMenuOpen(false);
              }}
            >
              {sections}
            </nav>
          </SheetContent>
        </Sheet>
      )}

      <main
        id="conteudo"
        tabIndex={-1}
        className={cn("flex min-w-0 flex-1 flex-col outline-none", bottomBar && "max-md:pb-16")}
      >
        {children}
      </main>

      {bottomBar && (
        <nav
          aria-label={navLabel}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <ul className="flex h-16 items-stretch">
            {items.map((item) => (
              <li key={item.id} className="flex min-w-0 flex-1">
                {renderBottomLink(item, item.id === activeId, renderLink)}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

function SidebarSections({
  nav,
  activeId,
  renderLink,
}: Pick<AppShellProps, "nav" | "activeId"> & { renderLink: LinkRenderer }) {
  return (
    <>
      {nav.map((section) => (
        <div key={section.id} className="flex flex-col gap-0.5 py-2 first:pt-0">
          {section.label && (
            <p className="px-3 pb-1 text-caption uppercase text-muted-foreground">
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  {renderLink(item.href, <SidebarItemContent item={item} />, {
                    className: cn(
                      "flex h-11 items-center gap-3 rounded-sm px-3 text-ui text-muted-foreground md:h-9",
                      "transition-[background-color,color,padding] duration-(--duration-fast) ease-enter",
                      "hover:bg-sidebar-accent hover:text-foreground focus-visible:focus-outline-inset",
                      // Ativo: peso, tinta cheia e deslocamento para dentro.
                      active && "bg-sidebar-accent pl-4 font-semibold text-foreground",
                    ),
                    ...(active ? { "aria-current": "page" as const } : {}),
                  })}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

function SidebarItemContent({ item }: { item: NavItem }) {
  return (
    <>
      <IconSlot>{item.icon}</IconSlot>
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge !== undefined && item.badge > 0 && (
        <span className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground">
          {item.badge}
        </span>
      )}
    </>
  );
}

function renderBottomLink(item: NavItem, active: boolean, renderLink: LinkRenderer) {
  const content = (
    <>
      <span
        className={cn(
          "relative flex h-7 w-12 items-center justify-center rounded-full transition-[background-color,translate] duration-(--duration-fast) ease-enter",
          active && "-translate-y-0.5 bg-sidebar-accent",
        )}
      >
        <IconSlot className="[&_svg:not([class*='size-'])]:size-5">{item.icon}</IconSlot>
        {item.badge !== undefined && item.badge > 0 && (
          <span className="absolute -top-1 right-0.5 min-w-4 rounded-full bg-foreground px-1 text-center text-[0.6875rem] leading-4 font-semibold tabular-nums text-background">
            {item.badge}
          </span>
        )}
      </span>
      <span className="max-w-full truncate px-1">{item.label}</span>
    </>
  );
  return renderLink(item.href, content, {
    className: cn(
      "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-meta text-muted-foreground focus-visible:focus-outline-inset",
      active && "font-semibold text-foreground",
    ),
    ...(active ? { "aria-current": "page" as const } : {}),
  });
}
