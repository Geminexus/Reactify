import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  type ComponentProps,
  type ReactNode,
} from "react";

import {
  useAppShellBase,
  useAppShellToggles,
  type AppShellBarVariant,
  type AppShellBase,
  type AppShellToggles,
} from "../app-shell/app-shell-context";
import type { NavConfig, NavItemPropsFn } from "../nav/nav";
import { useNavActive } from "../nav/use-nav-active";
import { AppBarNav, type AppBarNavProps } from "./app-bar-nav";
import { AppBarMobileMenu, type AppBarMobileMenuProps } from "./app-bar-mobile-menu";
import { useBrandClass } from "./app-bar-brand-fit";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useScopeElement } from "../../../lib/responsive-scope";
import { ShellRegionContext } from "../../../lib/shell-geometry";
import { cn } from "../../../lib/utils";
import { TruncatedText } from "../../content/truncated-text/truncated-text";

export type { AppBarNavProps } from "./app-bar-nav";
export type { AppBarMobileMenuProps } from "./app-bar-mobile-menu";

/**
 * As partes da AppBar, para `classNames`: `menuButton` (o botão que abre a
 * drawer), `brand` (a marca; com `brandHref`, o próprio link), `nav` (o
 * `<nav>` da navegação em linha), `navItem` (cada link, ação ou grupo dela),
 * `navMenu` (o menu que o grupo da navegação abre), `navPanel` (o conteúdo do
 * painel do grupo `layout: "panel"`), `navPanelItem` (cada link ou ação do
 * painel) e `navPanelFeatured` (o cartão de destaque dele),
 * `title`, `content` (a área do `children`, entre o título e as ações),
 * `actions` e `endButton` (a caixa do botão que abre a drawer `end`, depois
 * das ações).
 */
export const appBarParts = [
  "menuButton",
  "brand",
  "nav",
  "navItem",
  "navMenu",
  "navPanel",
  "navPanelItem",
  "navPanelFeatured",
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
    values: ["docked", "floating", "inset", "plain"],
    when: "O acabamento em vigor: o `variant` dado ou, sem ele, `inset` dentro de um `AppShell` `inset` (no desktop) e `docked` no resto.",
  },
  {
    part: "navItem",
    attr: "data-active",
    when: "A página aberta, ou o grupo que a contém (o link também traz `aria-current`).",
  },
  { part: "navItem", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
  { part: "navItem", attr: "data-popup-open", when: "O menu ou o painel do grupo está aberto." },
  { part: "navPanelItem", attr: "data-active", when: "O link do painel é a página aberta." },
  {
    part: "navPanelItem",
    attr: "data-disabled",
    when: "Item do painel indisponível (`disabled`).",
  },
] as const satisfies readonly StateAttribute<AppBarPart>[];

/** As subpeças da AppBar para o `slotProps`: o `<nav>` da navegação em linha. */
export interface AppBarSlotProps {
  /** Props nativas do `<nav>` (`aria-label`, `className`) e o `hide` por breakpoint. */
  nav: AppBarNavProps;
  /** A gaveta do menu de celular da barra solta (`mobileMenu`): lado, cabeçalho, rodapé, classes. */
  mobileMenu: AppBarMobileMenuProps;
}

/** O que o slot `menuButton` recebe: o estado da drawer `start` do shell. */
export interface AppBarMenuButtonVars {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/**
 * `docked`: faixa na largura toda, com filete embaixo, sem raio nem sombra.
 * `floating`: pílula com sombra, afastada das bordas.
 * `plain`: a faixa do `docked` sem superfície: o fundo da página, sem fio.
 */
export type AppBarVariant = "docked" | "floating" | "plain";

export interface AppBarProps extends Omit<ComponentProps<"header">, "title">, KitCommonProps {
  /**
   * Acabamento da barra. Padrão: `docked`; dentro de um `AppShell` `inset`
   * (no desktop), a barra vira um painel com borda e raio.
   */
  variant?: AppBarVariant;
  /** Logo ou nome do app, à esquerda. */
  brand?: ReactNode;
  /**
   * Destino da marca (em geral o início): a marca vira link pelo
   * `linkRenderer`, com o foco do kit. O nome do link é o texto da marca ou o
   * `alt` do logo; sem nenhum dos dois, avisa no console em desenvolvimento.
   *
   * @example
   * <AppBar brand={<img src="/logo.svg" alt="Loja Centro" />} brandHref="/" />
   */
  brandHref?: string;
  /**
   * Navegação em linha, depois da marca, a partir do breakpoint de celular.
   * `true` lê a `nav` do `AppShell`; uma `NavConfig` própria vence. As seções
   * viram uma fila só, sem o título da seção; o grupo abre um menu embaixo
   * ou, com `layout: "panel"`, o painel largo de site (links em colunas, com
   * `description`, `icon` e o `featured` do grupo).
   * No celular a fila some (a `BottomNav` e a drawer cuidam); a faixa muda
   * por `slotProps.nav.hide`. Sem espaço, a fila rola na horizontal com
   * esmaecimento nas pontas, sem quebrar nem encolher: até cinco itens
   * cabem bem.
   *
   * @example
   * <AppShell nav={nav} appBar={<AppBar brand={<Logo />} brandHref="/" nav />} mobileNav={<BottomNav />}>…</AppShell>
   */
  nav?: NavConfig | boolean;
  /**
   * `id` do item da página aberta na `nav`. Sem ele, o do `AppShell` (com
   * `nav` em `true`) ou o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /**
   * Props do elemento de cada item da `nav` (pré-carregar a rota no hover,
   * marcar para teste). Sem ela, com `nav` em `true`, vale o `navItemProps`
   * do `AppShell`. Ver `NavItemPropsFn`.
   */
  navItemProps?: NavItemPropsFn;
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
   * Fora de um `AppShell` (página de apresentação, site), com `nav`: onde a
   * fila em linha some (no celular, por padrão), um botão de menu no fim da
   * barra abre a mesma navegação numa gaveta, com a marca no cabeçalho. A
   * gaveta fecha ao escolher um item e quando a rota muda. `false` desliga
   * (a página traz o próprio menu). A gaveta se ajusta por
   * `slotProps.mobileMenu` (lado, rodapé com a chamada da página). Dentro do
   * `AppShell` não vale: lá o menu é a drawer `start` do shell. Padrão: `true`.
   *
   * @example
   * <AppBar brand={<Logo />} brandHref="/" nav={nav} slotProps={{ mobileMenu: { footer: <Button block>Começar agora</Button> } }} />
   */
  mobileMenu?: boolean;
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
  /**
   * Props das subpeças (`AppBarSlotProps`): `nav` vai ao `<nav>` da navegação
   * em linha, com o `hide` por breakpoint.
   *
   * @example
   * slotProps={{ nav: { "aria-label": "Seções", hide: { base: true, lg: false } } }}
   */
  slotProps?: SlotProps<AppBarSlotProps>;
}

// Avisos de uso errado (`menuButton="always"`, `nav` sem itens, `brandHref`
// sem marca), cada um uma vez só.
const usageWarnings = {
  outside:
    'AppBar: `menuButton="always"` fora de um `AppShell` não mostra botão. Ponha a AppBar no `appBar` de um `AppShell` com uma `Drawer` em `start`.',
  noStart:
    'AppBar: `menuButton="always"` num `AppShell` sem drawer `start` não mostra botão. Passe a navegação em `start` (uma `Drawer`) ou tire o `menuButton`.',
  navWithoutConfig:
    "AppBar: `nav` em `true` sem `nav` no `AppShell`: a navegação em linha não aparece. Passe a `nav` ao `AppShell` ou uma `NavConfig` em `nav`.",
  navEmpty:
    "AppBar: `nav` sem itens (só seções vazias): a navegação em linha não aparece. Ponha itens nas seções ou tire a `nav`.",
  brandHrefWithoutBrand:
    "AppBar: `brandHref` sem `brand`: não há marca para virar link. Passe a `brand` (logo ou nome do app) ou tire o `brandHref`.",
} as const;

const brandUnnamed =
  "AppBar: a marca com `brandHref` virou um link sem nome. Ponha texto na marca, `alt` no logo ou `aria-label` no ícone.";

/**
 * Registra no shell a variante resolvida da barra que está na região da barra
 * (embrulhada ou não pelo app): o `banner` acompanha a pílula da `floating`.
 * Uma `AppBar` em outra região (num cartão do conteúdo) não registra. Cada
 * barra registra pelo próprio `useId`: com duas na região (uma do celular e
 * uma do desktop), a que sai tira só o próprio registro, e vale a outra. O
 * `useLayoutEffect` aplica antes da pintura; no HTML do servidor o banner sai
 * sem o ajuste até hidratar.
 */
function useRegisterBarVariant(shell: AppShellBase | null, resolved: AppShellBarVariant) {
  const id = useId();
  const inBarRegion = useContext(ShellRegionContext) === "appBar";
  const register = inBarRegion ? shell?.setAppBarVariant : undefined;
  useLayoutEffect(() => {
    if (!register) return;
    register(id, resolved);
    return () => register(id, null);
  }, [register, id, resolved]);
}

const variantClass = {
  // Com `viewport-fit=cover` o fundo desce sob o entalhe e o conteúdo fica nos 56px de baixo.
  docked:
    "min-h-[calc(--spacing(14)+env(safe-area-inset-top,0px))] border-b border-border bg-card pt-[env(safe-area-inset-top,0px)] pl-[max(--spacing(4),env(safe-area-inset-left,0px))] pr-[max(--spacing(4),env(safe-area-inset-right,0px))]",
  floating: "min-h-14 rounded-full border border-border bg-card px-3 shadow-sm",
  inset: "min-h-14 rounded-xl border border-border bg-card px-4",
  plain:
    "min-h-[calc(--spacing(14)+env(safe-area-inset-top,0px))] pt-[env(safe-area-inset-top,0px)] pl-[max(--spacing(4),env(safe-area-inset-left,0px))] pr-[max(--spacing(4),env(safe-area-inset-right,0px))] text-foreground",
} as const;

/**
 * Barra do topo: botão de menu (no celular, ou em qualquer largura com
 * `menuButton="always"`, dentro de um `AppShell` com drawer `start`), marca
 * (link com `brandHref`), navegação em linha (`nav`, a partir do breakpoint
 * de celular), título, `children` (o meio, como uma busca) e ações. A raiz é um
 * `<header>` (região `banner` quando é filha direta do `body`). Com o botão
 * de menu à vista e um `title` (ou `children`), abaixo de `sm` (640px) a
 * marca sai e o título fica com o espaço; sem eles, a marca fica entre o
 * menu e as ações quando cabe na largura (medida) e sai quando não cabe. Um
 * `classNames.brand` que mude a exibição usa o mesmo prefixo (`sm:`).
 *
 * O `variant` vem da instância, do `KitDefaults` ou da casca: dentro de um
 * `AppShell` `inset` a barra é `inset` (painel), senão `docked`; `floating`
 * é sempre escolha explícita. A raiz expõe o resultado em `data-variant`.
 * `variant`, `className`, `classNames`, `slots` e `slotProps` aceitam padrão
 * pelo `KitDefaults` (chave `AppBar`).
 *
 * @example
 * <AppBar brand={<Logo />} brandHref="/" nav actions={<MenuDaConta />} />
 */
export function AppBar(allProps: AppBarProps) {
  const {
    variant,
    menuButton = "mobile",
    mobileMenu = true,
    brand,
    brandHref,
    nav,
    activeId: ownActiveId,
    navItemProps,
    title,
    actions,
    endButton,
    className,
    classNames,
    slots,
    slotProps,
    children,
    ...rest
  } = useKitDefaults("AppBar", allProps);
  const { messages, linkRenderer: renderLink } = useKit();
  const shell = useAppShellBase();
  const inline = useNavActive(typeof nav === "object" ? nav : undefined, ownActiveId, {
    useShellNav: nav === true,
    itemProps: navItemProps,
  });
  const navItems = (inline.nav ?? []).reduce((total, section) => total + section.items.length, 0);
  // O uso de `nav` e da marca que não desenha nada: um aviso por caso.
  const misusedBar =
    nav === true && inline.nav === undefined
      ? "navWithoutConfig"
      : inline.nav !== undefined && navItems === 0
        ? "navEmpty"
        : null;
  const brandMissing = brandHref !== undefined && !hasContent(brand);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (misusedBar) warnOnce(usageWarnings[misusedBar]);
    if (brandMissing) warnOnce(usageWarnings.brandHrefWithoutBrand);
  }, [misusedBar, brandMissing]);
  const brandId = useId();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || brandHref === undefined) return;
    const link = document.getElementById(brandId);
    if (link && !hasName(link)) warnOnce(brandUnnamed);
  }, [brandHref, brand, brandId]);
  const showMenu = shell !== null && shell.hasStart && (shell.isMobile || menuButton === "always");
  // Fora do shell, a barra com navegação traz o próprio menu de celular.
  const ownMenu = shell === null && mobileMenu && navItems > 0;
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
      warnOnce(usageWarnings[misusedMenuButton]);
    }
  }, [misusedMenuButton]);
  const resolved = variant ?? (shell?.variant === "inset" ? "inset" : "docked");
  useRegisterBarVariant(shell, resolved);
  const [header, setHeader] = useScopeElement(rest.ref);
  const brandClass = useBrandClass(
    header,
    // O menu próprio da barra solta conta como o do shell: a marca que não cabe
    // no celular sai da linha e segue no cabeçalho da gaveta.
    { showMenu: showMenu || ownMenu, brand, title, content: children },
    classNames?.brand,
  );

  return (
    <header
      {...rest}
      ref={setHeader}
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
      {showMenu && (
        <MenuButton
          shell={shell}
          slot={slots?.menuButton}
          label={messages.openMenu}
          className={classNames?.menuButton}
        />
      )}
      {hasContent(brand) &&
        (brandHref === undefined ? (
          <div data-slot="app-bar-brand" className={brandClass}>
            {brand}
          </div>
        ) : (
          renderLink(brandHref, brand, {
            id: brandId,
            "data-slot": "app-bar-brand",
            className: cn(brandClass, "rounded-sm focus-visible:focus-outline"),
          })
        ))}
      {navItems > 0 && inline.nav !== undefined && (
        <AppBarNav
          nav={inline.nav}
          activeId={inline.activeId}
          itemProps={inline.itemProps}
          itemClassName={classNames?.navItem}
          menuClassName={classNames?.navMenu}
          panelClassNames={{
            panel: classNames?.navPanel,
            item: classNames?.navPanelItem,
            featured: classNames?.navPanelFeatured,
          }}
          navClassName={classNames?.nav}
          navProps={slotProps?.nav}
        />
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
          className={cn(
            "flex min-w-0 flex-1 items-center",
            // Um campo (a busca) no meio não estica sem limite: 28rem, ou o que
            // a variável `--app-bar-search-max-width` disser (no `classNames.content`).
            "*:data-[slot=field]:max-w-[var(--app-bar-search-max-width,28rem)]",
            classNames?.content,
          )}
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
      {ownMenu && inline.nav !== undefined && (
        <AppBarMobileMenu
          nav={inline.nav}
          activeId={inline.activeId}
          itemProps={inline.itemProps}
          brand={brand}
          navHide={slotProps?.nav?.hide}
          buttonSlot={slots?.menuButton}
          buttonClassName={classNames?.menuButton}
          // Sem nada antes que empurre (título, conteúdo, ações), o botão vai ao fim.
          pushEnd={
            !hasContent(title) &&
            !hasContent(children) &&
            !hasContent(actions) &&
            !hasContent(endButton)
          }
          drawerProps={slotProps?.mobileMenu}
        />
      )}
    </header>
  );
}

// O botão alterna o estado da drawer `start` que vale agora, um por modo:
// a temporária (no celular, ou de `mode="temporary"` no desktop) abre por
// `open`; o rail fica fixo expandido por `railPinned`; a permanente some
// por `startHidden` (à vista é o "aberto"). É uma peça própria: só ela lê o
// estado que abre e fecha, e abrir a drawer não renderiza de novo a barra.
function MenuButton({
  shell,
  slot,
  label,
  className,
}: {
  shell: AppShellBase;
  slot: NonNullable<AppBarProps["slots"]>["menuButton"];
  label: string;
  className: string | undefined;
}) {
  const toggles = useAppShellToggles();
  const { target, menuOpen, setMenuOpen } = startMenu(shell, toggles);
  return renderSlot(slot, { open: menuOpen, setOpen: setMenuOpen }, () => (
    <button
      type="button"
      data-slot="app-bar-menu-button"
      aria-label={label}
      aria-haspopup={target === "temporary" ? "dialog" : undefined}
      aria-expanded={menuOpen}
      onClick={() => setMenuOpen(!menuOpen)}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground",
        "transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline",
        className,
      )}
    >
      <KitIcon name="menu" />
    </button>
  ));
}

function startMenu(shell: AppShellBase, toggles: AppShellToggles | null) {
  const target =
    shell.isMobile || shell.startMode === "temporary"
      ? "temporary"
      : shell.startMode === "rail"
        ? "rail"
        : "permanent";
  const menuOpen =
    toggles === null
      ? false
      : target === "temporary"
        ? toggles.open
        : target === "rail"
          ? toggles.railPinned
          : !toggles.startHidden;
  const setMenuOpen = (next: boolean) => {
    if (toggles === null) return;
    if (target === "temporary") toggles.setOpen(next);
    else if (target === "rail") toggles.setRailPinned(next);
    else toggles.setStartHidden(!next);
  };
  return { target, menuOpen, setMenuOpen };
}

// O link da marca tem nome: texto fora do `aria-hidden`, `alt` de imagem ou
// `aria-label` (nele ou num ícone dentro). Só para o aviso de dev.
function hasName(link: HTMLElement): boolean {
  if (link.getAttribute("aria-label") || link.getAttribute("aria-labelledby")) return true;
  if (link.querySelector('img[alt]:not([alt=""]), [aria-label]:not([aria-hidden="true"])')) {
    return true;
  }
  const copy = link.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove());
  return (copy.textContent ?? "").trim() !== "";
}
