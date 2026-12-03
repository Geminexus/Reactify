import type { ComponentProps, ReactNode } from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import { hasContent, renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes da AppBar, para `classNames`: `menuButton` (o botão que abre a
 * drawer no celular), `brand`, `title` e `actions`.
 */
export const appBarParts = ["menuButton", "brand", "title", "actions"] as const;
export type AppBarPart = (typeof appBarParts)[number];

/** O que o slot `menuButton` recebe: o estado da drawer `start` do shell. */
export interface AppBarMenuButtonVars {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export interface AppBarProps extends Omit<ComponentProps<"header">, "title"> {
  /** Logo ou nome do app, à esquerda. */
  brand?: ReactNode;
  /**
   * Título da página aberta. É texto (`<p data-slot="app-bar-title">`), não
   * heading: o `h1` da tela é o da `Page`.
   */
  title?: ReactNode;
  /** Ações à direita (busca, usuário, novo pedido). */
  actions?: ReactNode;
  /** Classes por parte (`appBarParts`); somam às do kit. */
  classNames?: ClassNames<AppBarPart>;
  /**
   * Conteúdo das partes. `menuButton` em função recebe `{ open, setOpen }` e
   * o botão padrão; ele só existe no celular, com drawer `start` no shell.
   */
  slots?: Slots<{ menuButton: AppBarMenuButtonVars }>;
}

/**
 * Barra do topo, uma pílula flutuante: botão de menu (só no celular, dentro
 * de um `AppShell` com drawer `start`), marca, título e ações. A raiz é um
 * `<header>` (região `banner` quando é filha direta do `body`). Com o botão
 * de menu à vista, abaixo de `sm` (640px) a marca sai e o título fica com o
 * espaço; um `classNames.brand` que mude a exibição usa o mesmo prefixo
 * (`sm:`). `className`,
 * `classNames` e `slots` aceitam padrão pelo `KitDefaults` (chave `AppBar`).
 */
export function AppBar(allProps: AppBarProps) {
  const { brand, title, actions, className, classNames, slots, ...rest } = useKitDefaults(
    "AppBar",
    allProps,
  );
  const { messages } = useKit();
  const shell = useAppShell();
  const showMenu = shell !== null && shell.isMobile && shell.hasStart;

  return (
    <header
      data-slot="app-bar"
      {...rest}
      className={cn(
        "mx-2 mt-2 flex min-h-14 items-center gap-3 rounded-full border border-border bg-card px-3 text-card-foreground shadow-sm",
        className,
      )}
    >
      {showMenu &&
        renderSlot(slots?.menuButton, { open: shell.open, setOpen: shell.setOpen }, () => (
          <button
            type="button"
            aria-label={messages.openMenu}
            aria-haspopup="dialog"
            aria-expanded={shell.open}
            onClick={() => shell.setOpen(true)}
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
        <p
          data-slot="app-bar-title"
          className={cn("min-w-0 flex-1 truncate text-ui font-semibold", classNames?.title)}
        >
          {title}
        </p>
      )}
      {hasContent(actions) && (
        <div
          className={cn(
            "flex shrink-0 items-center gap-2",
            !hasContent(title) && "ms-auto",
            classNames?.actions,
          )}
        >
          {actions}
        </div>
      )}
    </header>
  );
}
