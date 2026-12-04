import type { ComponentProps, ReactNode } from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import { hasContent, renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes da AppBar, para `classNames`: `menuButton` (o botão que abre a
 * drawer), `brand`, `title`, `content` (a área do `children`, entre o título
 * e as ações), `actions` e `endButton` (a caixa do botão que abre a drawer
 * `end`, depois das ações).
 */
export const appBarParts = [
  "menuButton",
  "brand",
  "title",
  "content",
  "actions",
  "endButton",
] as const;
export type AppBarPart = (typeof appBarParts)[number];

/** O que o slot `menuButton` recebe: o estado da drawer `start` do shell. */
export interface AppBarMenuButtonVars {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/**
 * `docked`: faixa na largura toda, com filete embaixo, sem raio nem sombra.
 * `floating`: pílula com sombra, afastada das bordas.
 */
export type AppBarVariant = "docked" | "floating";

export interface AppBarProps extends Omit<ComponentProps<"header">, "title"> {
  /**
   * Acabamento da barra. Padrão: `docked`; dentro de um `AppShell` `inset`
   * (no desktop), a barra vira um painel com borda e raio.
   */
  variant?: AppBarVariant;
  /** Logo ou nome do app, à esquerda. */
  brand?: ReactNode;
  /**
   * Quando o botão de menu aparece. `mobile`: só no celular, onde ele abre a
   * drawer temporária. `always`: também no desktop, onde ele alterna a
   * navegação `start` (a permanente some, o rail fica fixo expandido).
   * Padrão: `mobile`.
   */
  menuButton?: "mobile" | "always";
  /**
   * Título da página aberta. É um `<div data-slot="app-bar-title">`, não
   * heading: o `h1` da tela é o da `Page`.
   */
  title?: ReactNode;
  /**
   * Conteúdo do meio, entre o título e as ações (um campo de busca, filtros).
   * Ocupa o espaço que sobra.
   */
  children?: ReactNode;
  /** Ações à direita (busca, usuário, novo pedido). */
  actions?: ReactNode;
  /**
   * O botão que abre a drawer `end` (detalhes, filtros), depois das ações. O
   * kit só o posiciona: o app desenha o botão e o clique chama
   * `useAppShell()?.setEndOpen(true)`. Ele aparece em qualquer largura; para
   * mostrá-lo só no celular, o app confere `isMobile` no próprio botão.
   */
  endButton?: ReactNode;
  /** Classes por parte (`appBarParts`); somam às do kit. */
  classNames?: ClassNames<AppBarPart>;
  /**
   * Conteúdo das partes. `menuButton` em função recebe `{ open, setOpen }` e
   * o botão padrão; ele existe no celular (ou em qualquer largura, com
   * `menuButton="always"`), com drawer `start` no shell. No desktop, `open`
   * diz se a navegação está no estado padrão do modo.
   */
  slots?: Slots<{ menuButton: AppBarMenuButtonVars }>;
}

const variantClass = {
  docked: "min-h-14 border-b border-border bg-card px-4",
  floating: "min-h-14 rounded-full border border-border bg-card px-3 shadow-sm",
  inset: "min-h-14 rounded-xl border border-border bg-card px-4",
} as const;

/**
 * Barra do topo: botão de menu (no celular, ou em qualquer largura com
 * `menuButton="always"`, dentro de um `AppShell` com drawer `start`), marca,
 * título, `children` (o meio, como uma busca) e ações. A raiz é um
 * `<header>` (região `banner` quando é filha direta do `body`). Com o botão
 * de menu à vista, abaixo de `sm` (640px) a marca sai e o título fica com o
 * espaço; um `classNames.brand` que mude a exibição usa o mesmo prefixo
 * (`sm:`).
 *
 * O `variant` vem da instância, do `KitDefaults` ou da casca: dentro de um
 * `AppShell` `inset` a barra é `inset` (painel), senão `docked`; `floating`
 * é sempre escolha explícita. A raiz expõe o resultado em `data-variant`.
 * `variant`, `className`, `classNames` e `slots` aceitam padrão pelo
 * `KitDefaults` (chave `AppBar`).
 */
export function AppBar(allProps: AppBarProps) {
  const {
    variant,
    menuButton = "mobile",
    brand,
    title,
    actions,
    endButton,
    className,
    classNames,
    slots,
    children,
    ...rest
  } = useKitDefaults("AppBar", allProps);
  const { messages } = useKit();
  const shell = useAppShell();
  const showMenu = shell !== null && shell.hasStart && (shell.isMobile || menuButton === "always");
  // No celular o botão abre a drawer temporária; no desktop alterna a
  // navegação `start` entre o estado padrão do modo e o outro.
  // No rail o estado padrão é o recolhido: "à vista" é a expansão fixa, o
  // inverso de `desktopStartOpen`. Na permanente os dois coincidem.
  const railMode = shell?.startMode === "rail";
  const menuOpen =
    shell === null
      ? false
      : shell.isMobile
        ? shell.open
        : railMode
          ? !shell.desktopStartOpen
          : shell.desktopStartOpen;
  const setMenuOpen = (next: boolean) => {
    if (shell === null) return;
    if (shell.isMobile) shell.setOpen(next);
    else shell.setDesktopStartOpen(railMode ? !next : next);
  };
  const resolved = variant ?? (shell?.variant === "inset" ? "inset" : "docked");

  return (
    <header
      data-slot="app-bar"
      data-variant={resolved}
      {...rest}
      className={cn(
        "flex items-center gap-3 text-card-foreground",
        variantClass[resolved],
        // Dentro do inset a região já dá o espaço de 8px: sem margem própria.
        resolved === "floating" && shell?.variant !== "inset" && "mx-2 mt-2",
        className,
      )}
    >
      {showMenu &&
        renderSlot(slots?.menuButton, { open: menuOpen, setOpen: setMenuOpen }, () => (
          <button
            type="button"
            aria-label={messages.openMenu}
            aria-haspopup={shell.isMobile ? "dialog" : undefined}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground",
              "transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline",
              classNames?.menuButton,
            )}
          >
            <KitIcon name="menu" />
          </button>
        ))}
      {hasContent(brand) && (
        <div
          className={cn(
            "shrink-0 items-center gap-2 text-ui font-semibold",
            // Com o botão de menu, abaixo de `sm` a marca sai e o título fica
            // com o espaço (a marca segue na drawer).
            showMenu ? "hidden sm:flex" : "flex",
            classNames?.brand,
          )}
        >
          {brand}
        </div>
      )}
      {hasContent(title) && (
        <div
          data-slot="app-bar-title"
          className={cn(
            "min-w-0 truncate text-ui font-semibold",
            // Com conteúdo no meio, o título fica do tamanho do texto.
            !hasContent(children) && "flex-1",
            classNames?.title,
          )}
        >
          {title}
        </div>
      )}
      {hasContent(children) && (
        <div
          data-slot="app-bar-content"
          className={cn("flex min-w-0 flex-1 items-center", classNames?.content)}
        >
          {children}
        </div>
      )}
      {hasContent(actions) && (
        <div
          className={cn(
            "flex shrink-0 items-center gap-2",
            !hasContent(title) && !hasContent(children) && "ms-auto",
            classNames?.actions,
          )}
        >
          {actions}
        </div>
      )}
      {hasContent(endButton) && (
        <div
          data-slot="app-bar-end-button"
          className={cn(
            "flex shrink-0 items-center",
            !hasContent(title) && !hasContent(children) && !hasContent(actions) && "ms-auto",
            classNames?.endButton,
          )}
        >
          {endButton}
        </div>
      )}
    </header>
  );
}
