import { useEffect, type ComponentProps, type ReactNode } from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { TruncatedText } from "../../content/truncated-text/truncated-text";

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

/** Os atributos `data-*` estáveis da AppBar (`StateAttribute`), na raiz. */
export const appBarStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["docked", "floating", "inset"],
    when: "O acabamento em vigor: o `variant` dado ou, sem ele, `inset` dentro de um `AppShell` `inset` (no desktop) e `docked` no resto.",
  },
] as const satisfies readonly StateAttribute<AppBarPart>[];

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

export interface AppBarProps extends Omit<ComponentProps<"header">, "title">, KitCommonProps {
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
   * navegação `start` conforme o modo dela (a permanente some, o rail fica
   * fixo expandido, a temporária abre). Só vale dentro de um `AppShell` com
   * drawer `start`; fora disso, avisa no console em desenvolvimento.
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
   * `menuButton="always"`), com drawer `start` no shell. `open` é `true`
   * quando a navegação está à vista por inteiro: a temporária aberta (no
   * celular, ou de `mode="temporary"` no desktop), o rail fixo expandido ou
   * a permanente à vista (não escondida). `setOpen(next)` leva a ele.
   */
  slots?: Slots<{ menuButton: AppBarMenuButtonVars }>;
}

// Avisos de uso errado do `menuButton="always"`, cada um uma vez só.
const menuButtonWarnings = {
  outside:
    'AppBar: `menuButton="always"` fora de um `AppShell` não mostra botão. Ponha a AppBar no `appBar` de um `AppShell` com uma `Drawer` em `start`.',
  noStart:
    'AppBar: `menuButton="always"` num `AppShell` sem drawer `start` não mostra botão. Passe a navegação em `start` (uma `Drawer`) ou tire o `menuButton`.',
} as const;

const variantClass = {
  // Com `viewport-fit=cover` o fundo desce sob o entalhe e o conteúdo fica nos 56px de baixo.
  docked:
    "min-h-[calc(--spacing(14)+env(safe-area-inset-top,0px))] border-b border-border bg-card pt-[env(safe-area-inset-top,0px)] pl-[max(--spacing(4),env(safe-area-inset-left,0px))] pr-[max(--spacing(4),env(safe-area-inset-right,0px))]",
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
  const misusedMenuButton =
    menuButton === "always"
      ? shell === null
        ? "outside"
        : shell.hasStart
          ? null
          : "noStart"
      : null;
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && misusedMenuButton) {
      warnOnce(menuButtonWarnings[misusedMenuButton]);
    }
  }, [misusedMenuButton]);
  // O botão alterna o estado da drawer `start` que vale agora, um por modo:
  // a temporária (no celular, ou de `mode="temporary"` no desktop) abre por
  // `open`; o rail fica fixo expandido por `railPinned`; a permanente some
  // por `startHidden` (à vista é o "aberto").
  const target =
    shell === null
      ? null
      : shell.isMobile || shell.startMode === "temporary"
        ? "temporary"
        : shell.startMode === "rail"
          ? "rail"
          : "permanent";
  const menuOpen =
    shell === null
      ? false
      : target === "temporary"
        ? shell.open
        : target === "rail"
          ? shell.railPinned
          : !shell.startHidden;
  const setMenuOpen = (next: boolean) => {
    if (shell === null) return;
    if (target === "temporary") shell.setOpen(next);
    else if (target === "rail") shell.setRailPinned(next);
    else shell.setStartHidden(!next);
  };
  const resolved = variant ?? (shell?.variant === "inset" ? "inset" : "docked");

  return (
    <header
      {...rest}
      data-slot="app-bar"
      data-variant={resolved}
      className={cn(
        "flex items-center gap-3 text-card-foreground",
        variantClass[resolved],
        // Dentro do inset a região já dá o espaço de 8px: sem margem própria.
        resolved === "floating" &&
          shell?.variant !== "inset" &&
          "mt-[calc(--spacing(2)+env(safe-area-inset-top,0px))] ml-[calc(--spacing(2)+env(safe-area-inset-left,0px))] mr-[calc(--spacing(2)+env(safe-area-inset-right,0px))]",
        className,
      )}
    >
      {showMenu &&
        renderSlot(slots?.menuButton, { open: menuOpen, setOpen: setMenuOpen }, () => (
          <button
            type="button"
            data-slot="app-bar-menu-button"
            aria-label={messages.openMenu}
            aria-haspopup={target === "temporary" ? "dialog" : undefined}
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
          data-slot="app-bar-brand"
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
            "min-w-0 text-ui font-semibold",
            // Título em texto corta pelo `TruncatedText` (tooltip com o inteiro);
            // um nó qualquer só corta.
            typeof title !== "string" && "truncate",
            // Com conteúdo no meio, o título fica do tamanho do texto.
            !hasContent(children) && "flex-1",
            classNames?.title,
          )}
        >
          {typeof title === "string" ? <TruncatedText text={title} className="block" /> : title}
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
          data-slot="app-bar-actions"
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
