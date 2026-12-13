import type { MouseEvent, ReactNode } from "react";

import { navListParts, NavList, type NavListProps } from "../nav/nav-list";
import type { NavConfig } from "../nav/nav";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "../../../primitives/sheet";
import { hasContent } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { ResponsiveScopeProvider } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";
import type {
  DrawerBackdrop,
  DrawerClassNames,
  DrawerLocation,
  DrawerProps,
  DrawerRenderState,
} from "./drawer";
import { panelClass } from "./drawer-styles";

/*
 * O conteúdo da Drawer (header, a `nav` ou o `children`, footer) e o painel da
 * temporária. Funções que devolvem o JSX, não componentes: a árvore fica a
 * mesma de quando moravam dentro da `Drawer`. Moram fora do `drawer.tsx` só
 * pelo tamanho.
 */

/** O que o conteúdo da Drawer lê da peça. */
export interface DrawerBodyOptions {
  header: DrawerProps["header"];
  footer: DrawerProps["footer"];
  breakpointsOf: DrawerProps["breakpointsOf"];
  panel: HTMLElement | null;
  classNames: DrawerClassNames | undefined;
  nav: NavConfig | undefined;
  activeId: string | undefined;
  submenu: DrawerProps["submenu"];
  activeIcon: DrawerProps["activeIcon"];
  itemRounded: DrawerProps["itemRounded"];
  itemProps: NavListProps["itemProps"];
  /** As classes que escondem o X da temporária por breakpoint (`closable`); `""` sem. */
  closeHidden: string;
  name: string;
  children: ReactNode;
}

// `close` (só na temporária) entra no fim da linha do header.
export function renderDrawerBody(
  options: DrawerBodyOptions,
  collapsed: boolean,
  toggle?: ReactNode,
  close?: ReactNode,
) {
  const {
    header,
    footer,
    breakpointsOf,
    panel,
    classNames,
    nav,
    activeId,
    submenu,
    activeIcon,
    itemRounded,
    itemProps,
    closeHidden,
    name,
    children,
  } = options;
  const state: DrawerRenderState = { collapsed };
  const headerNode = typeof header === "function" ? header(state) : header;
  const footerNode = typeof footer === "function" ? footer(state) : footer;
  return (
    <ResponsiveScopeProvider scope="container" breakpointsOf={breakpointsOf} container={panel}>
      {(hasContent(headerNode) || close) && (
        // `px-5`: o header e o footer alinham com os ícones da lista (o `p-2`
        // do conteúdo mais o `px-3` do item). Recolhido, centraliza como o
        // botão do rail.
        <div
          data-slot="drawer-header"
          className={cn(
            "flex shrink-0 items-center gap-2 py-3",
            collapsed ? "justify-center px-0" : "px-5",
            // Sem `header`, a linha só tem o X: some junto, sem faixa vazia.
            !hasContent(headerNode) && closeHidden,
            classNames?.header,
          )}
        >
          {headerNode}
          {close}
        </div>
      )}
      <div
        data-slot="drawer-content"
        className={cn(
          "min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-2",
          // Aberta, a barra fina tem o espaço reservado: quando a lista passa
          // da altura (um grupo que abre), a barra aparece sem roubar largura
          // dos itens. No rail recolhido a faixa é estreita demais para a
          // calha: a lista rola sem barra (roda e teclado seguem valendo).
          collapsed
            ? "scrollbar-none"
            : "scrollbar-thin scrollbar-gutter-stable scrollbar-thumb-sidebar-border scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/50",
          classNames?.content,
        )}
      >
        {nav ? (
          <NavList
            nav={nav}
            activeId={activeId}
            submenu={submenu}
            activeIcon={activeIcon}
            itemRounded={itemRounded}
            itemProps={itemProps}
            collapsed={collapsed}
            label={name}
            classNames={pickNavClassNames(classNames)}
          />
        ) : (
          children
        )}
      </div>
      {toggle}
      {hasContent(footerNode) && (
        <div
          data-slot="drawer-footer"
          className={cn(
            "flex shrink-0 flex-col justify-center border-t border-sidebar-border py-3",
            collapsed ? "items-center px-0" : "px-5",
            classNames?.footer,
          )}
        >
          {footerNode}
        </div>
      )}
    </ResponsiveScopeProvider>
  );
}

function pickNavClassNames(classNames: DrawerClassNames | undefined): NavListProps["classNames"] {
  if (!classNames) return undefined;
  const picked: NonNullable<NavListProps["classNames"]> = {};
  for (const part of navListParts) picked[part] = classNames[part];
  return picked;
}

// Clique que abre o link em outra aba ou janela: o painel continua aberto.
function opensElsewhere(event: MouseEvent<HTMLElement>): boolean {
  return event.ctrlKey || event.metaKey || event.shiftKey;
}

/** O que o painel da temporária lê da peça. */
export interface TemporaryDrawerOptions {
  /** As props nativas da raiz (vão ao painel do sheet). */
  rest: Omit<DrawerProps, keyof DrawerOwnKeys>;
  open: boolean;
  setOpen: (open: boolean) => void;
  setPanel: (node: HTMLElement | null) => void;
  location: DrawerLocation;
  panelContainer: string | false;
  className: string | undefined;
  classNames: DrawerClassNames | undefined;
  name: string;
  closeLabel: string;
  closeHidden: string;
  backdrop: DrawerBackdrop;
  background: ReactNode;
  body: (collapsed: boolean, toggle?: ReactNode, close?: ReactNode) => ReactNode;
}

// As props da Drawer que não são do elemento (a peça as tira antes do `rest`).
type DrawerOwnKeys = Pick<
  DrawerProps,
  | "location"
  | "mode"
  | "closable"
  | "backdrop"
  | "background"
  | "expandOnHover"
  | "swipeToOpen"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "header"
  | "footer"
  | "nav"
  | "activeId"
  | "submenu"
  | "activeIcon"
  | "itemRounded"
  | "itemProps"
  | "label"
  | "className"
  | "classNames"
  | "breakpointsOf"
  | "children"
>;

/**
 * A camada do `background`: atrás de todo o painel, fora do conteúdo que rola,
 * sem toque e fora da árvore acessível. A raiz (o `aside` ou o painel da
 * temporária) é o contexto dela (`relative isolate`).
 */
export function DrawerBackground({
  background,
  className,
}: {
  background: ReactNode;
  className?: string | undefined;
}) {
  if (!hasContent(background)) return null;
  return (
    <div
      data-slot="drawer-background"
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      {background}
    </div>
  );
}

// O `modal` do Base UI por fundo: `content` mantém o foco preso e libera o
// toque fora (a `start` acima do fundo); `none`, nem um nem outro.
const backdropModal = { screen: true, content: "trap-focus", none: false } as const;
const noBackdrop = { backdrop: "hidden" };

/** O painel da temporária: o sheet com o título `sr-only` e o X da drawer. */
export function renderTemporaryDrawer(options: TemporaryDrawerOptions) {
  const {
    rest,
    open,
    setOpen,
    setPanel,
    location,
    panelContainer,
    className,
    classNames,
    name,
    closeLabel,
    closeHidden,
    backdrop,
    background,
    body,
  } = options;
  const { onClick, ref: _ref, ...popupProps } = rest;
  // Delegação: o clique num link de dentro (da `nav` ou do `children`,
  // inclusive num submenu em portal) fecha o painel, salvo Ctrl/⌘/Shift
  // (nova aba ou janela). O `defaultPrevented` não conta: o `Link` do
  // router cancela o padrão em toda navegação de página única.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (opensElsewhere(event)) return;
    if (
      event.target instanceof Element &&
      event.target.closest("a[href], [data-slot=nav-list-action]")
    )
      setOpen(false);
  };
  return (
    // `content` deixa a `start` clicável por cima do fundo (o clique fora segue
    // fechando); `none` solta o foco e o toque no resto da página.
    <Sheet open={open} onOpenChange={(next) => setOpen(next)} modal={backdropModal[backdrop]}>
      <SheetContent
        {...popupProps}
        // A raiz da temporária é o `div` do painel, um `HTMLElement` como o
        // `aside`: a ref de `HTMLElement` recebe o `div` sem perda.
        ref={setPanel}
        data-slot="drawer"
        data-mode="temporary"
        data-location={location}
        data-backdrop={backdrop}
        side={location === "start" ? "left" : "right"}
        onClick={closeOnLink}
        showCloseButton={false}
        classNames={backdrop === "none" ? noBackdrop : undefined}
        // Temporária: área segura de cima, de baixo e do lado da borda (o `side` é físico).
        className={cn(
          "gap-0 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]",
          location === "start"
            ? "pl-[env(safe-area-inset-left,0px)]"
            : "pr-[env(safe-area-inset-right,0px)]",
          panelClass,
          panelContainer,
          hasContent(background) && "isolate",
          className,
        )}
      >
        <DrawerBackground background={background} className={classNames?.background} />
        <SheetTitle data-slot="drawer-title" className="sr-only">
          {name}
        </SheetTitle>
        {body(
          false,
          undefined,
          // O X da própria drawer: alvo de toque de 44px, no fim da linha do header.
          <SheetClose
            data-slot="drawer-close"
            className={cn(
              "ms-auto -me-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground",
              "transition-colors duration-(--duration-fast) ease-enter hover:bg-sidebar-accent focus-visible:focus-outline",
              closeHidden,
              classNames?.close,
            )}
          >
            <KitIcon name="close" />
            <span className="sr-only">{closeLabel}</span>
          </SheetClose>,
        )}
      </SheetContent>
    </Sheet>
  );
}
