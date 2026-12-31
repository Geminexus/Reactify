import type { HTMLAttributes, ReactNode } from "react";

import { matchActivePath, type PathCandidate } from "../../../lib/active-path";
import { disabledReasonText } from "../../../lib/disabled-reason";

/**
 * O que todo item da navegação tem: chave, rótulo, contagens, motivo de
 * indisponível e o gancho de teste.
 */
interface NavItemBase {
  /** Chave estável; o kit compara o `activeId` com ela. */
  id: string;
  /**
   * Rótulo do item: texto ou nó (`<>Pedidos <Tag /></>`). Quando não é texto,
   * passe também o `textValue`. Na `BottomNav`, a palavra que não cabe corta
   * com reticências só no rótulo em texto; em nó, o WebKit corta seco, sem "…".
   */
  label: ReactNode;
  /**
   * O texto do rótulo quando ele é um nó: nome acessível no rail, dica,
   * inicial (item sem ícone) e a largura do rótulo na `BottomNav`. Sem ele,
   * um rótulo em nó gera `console.error` em dev, na peça que precisa do texto.
   */
  textValue?: string;
  /** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */
  badge?: number;
  /**
   * Total informativo ("12 artistas"); `0` não aparece. Na lista aberta é um
   * número discreto à direita, sem fundo, na cor do item (parte `count` do
   * `classNames`); no rail e na `BottomNav`, o selo sobre o ícone. O nome
   * acessível sai "Artistas, 12" (`navItemTotal`). Com `badge` positivo, o
   * `badge` vence em todos os modos e o `count` não aparece: a pendência é o
   * que pede atenção.
   */
  count?: number;
  /**
   * Item indisponível: fica visível com `aria-disabled="true"`, focável, sem
   * agir e nunca ativo. Em texto, é o motivo: o leitor de tela o lê como
   * descrição e a dica o mostra (mouse, foco e toque). Vale em link, ação e
   * grupo (o grupo desabilitado não abre).
   */
  disabled?: boolean | string;
  /** Vai no elemento interativo do item (o link, o botão do grupo ou da ação). */
  "data-testid"?: string;
}

/**
 * Os ícones do item de primeiro nível, por estado e por plataforma. A escolha
 * é do kit (`navItemIcon`), igual em todas as peças:
 *
 * - lista da `Drawer`, rail, flyout e `AppBar`: `activeIcon ?? icon` no item
 *   ativo, `icon` no resto;
 * - `BottomNav`: inativo, `mobileIcon ?? icon`; ativo,
 *   `mobileActiveIcon ?? activeIcon ?? mobileIcon ?? icon`, nessa ordem.
 *
 * Com `activeIcon: false` na peça (ou na chave `NavList`, `Drawer` ou
 * `BottomNav` dos padrões), o ativo mantém o ícone do inativo.
 *
 * @example
 * { id: "home", label: "Início", href: "/", icon: <HomeIcon />, activeIcon: <HomeFilledIcon /> }
 */
export interface NavItemIcons {
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  /**
   * Ícone do item ativo (a página aberta, ou o grupo que a contém), como a
   * versão preenchida do `icon`. Vale em todos os modos; sem ele, o ativo usa
   * o `icon`.
   */
  activeIcon?: ReactNode;
  /**
   * Ícone na barra do celular (`BottomNav`), par do `shortLabel`. Sem ele, a
   * barra usa o `icon`.
   */
  mobileIcon?: ReactNode;
  /**
   * Ícone do item ativo na `BottomNav`. Sem ele, vale o `activeIcon`, depois
   * o `mobileIcon` e por fim o `icon`.
   */
  mobileActiveIcon?: ReactNode;
}

/** Link de primeiro nível da navegação. */
export interface NavLink extends NavItemBase, NavItemIcons {
  href: string;
  /**
   * Casa só o caminho igual ao `href` (com `currentPath`), não as páginas
   * dentro dele. Padrão: casa também `href/...`.
   */
  exact?: boolean;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** `true` põe o link na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /**
   * Rótulo curto para os lugares estreitos: "Onde" para "Onde cantar". Na
   * barra do celular (`BottomNav`), é o rótulo visível e também o nome
   * acessível do item (o nome segue o texto que se vê). No rail recolhido, dá
   * a inicial do item sem ícone; a dica e o nome seguem o `label` inteiro. A
   * drawer aberta mostra o `label`. Por ser texto, a palavra que não cabe na
   * barra corta com reticências em todo navegador.
   */
  shortLabel?: string;
  /** Efeito ao seguir o link (registro, fechar um painel); não cancela a navegação. */
  onSelect?: () => void;
}

/** Link dentro de um grupo (submenu): sem ícone. */
export interface NavChildLink extends NavItemBase {
  /**
   * Uma linha de apoio sob o rótulo, no painel do grupo `layout: "panel"` da
   * `AppBar`. A lista da `Drawer`, o flyout e a `BottomNav` não a mostram.
   */
  description?: ReactNode;
  /**
   * Ícone do link no painel do grupo `layout: "panel"`. Nos outros lugares o
   * filho de grupo segue sem ícone.
   */
  icon?: ReactNode;
  href: string;
  /** Casa só o caminho igual ao `href` (ver `NavLink.exact`). */
  exact?: boolean;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** Efeito ao seguir o link (ver `NavLink.onSelect`). */
  onSelect?: () => void;
}

/**
 * Grupo dentro de um grupo (o terceiro nível): sem ícone, com links e ações,
 * que não descem mais. Abre como o grupo de cima: painel embaixo no acordeão e
 * submenu ao lado no flyout. Não navega; fica ativo quando um filho é a
 * página aberta.
 */
export interface NavChildGroup extends NavItemBase {
  children: ReadonlyArray<NavChildLink | NavAction>;
}

/** O que vai dentro de um grupo: um link, uma ação ou um grupo (o terceiro nível). */
export type NavChildItem = NavChildLink | NavChildGroup | NavAction;

/**
 * O destaque do painel de um grupo `layout: "panel"`: um link em forma de
 * cartão (a novidade, o guia de início, a página do plano).
 *
 * @example
 * featured: { title: "Novidades de dezembro", description: "Etiquetas em lote e rastreio por lote.", href: "/novidades" }
 */
export interface NavFeatured {
  /** O título do cartão; é o texto do link. */
  title: ReactNode;
  /** O apoio sob o título. */
  description?: ReactNode;
  href: string;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** Imagem ou ilustração acima do título (decorativa: o nome do link é o título). */
  media?: ReactNode;
  /** Efeito ao seguir o link; não cancela a navegação. */
  onSelect?: () => void;
}

/**
 * Grupo com filhos: abre um submenu (flyout ou acordeão). Ele mesmo não
 * navega; fica marcado como ativo quando um filho (ou um neto, num
 * `NavChildGroup`) é a página aberta.
 */
export interface NavGroup extends NavItemBase, NavItemIcons {
  /**
   * Como o grupo abre na navegação em linha da `AppBar`. `menu` (padrão): o
   * menu suspenso. `panel`: o painel largo de site, com os links em colunas
   * (cada `NavChildGroup` vira uma coluna com título), a `description` e o
   * `icon` de cada link e o `featured`. Fora da `AppBar` (lista da `Drawer`,
   * rail, `BottomNav`), o grupo abre como qualquer outro.
   */
  layout?: "menu" | "panel";
  /** O destaque do painel (`layout: "panel"`): um cartão no fim, com mídia, título e descrição. */
  featured?: NavFeatured;
  /** `true` põe o grupo na barra inferior do celular, abrindo um menu com os filhos. */
  mobile?: boolean;
  /** Rótulo curto na `BottomNav` e inicial no rail (ver `NavLink.shortLabel`). */
  shortLabel?: string;
  children: ReadonlyArray<NavChildItem>;
}

/**
 * Item que executa algo em vez de navegar (sair, trocar de conta): um
 * `button` na lista e no rail, em qualquer nível. Com `mobile`, vira botão
 * na `BottomNav`.
 */
export interface NavAction extends NavItemBase, NavItemIcons {
  type: "action";
  /** `true` põe a ação na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /** Rótulo curto na `BottomNav` e inicial no rail (ver `NavLink.shortLabel`). */
  shortLabel?: string;
  /** Chamado no clique e no Enter; não roda com o item desabilitado. */
  onSelect: () => void;
}

export type NavItem = NavLink | NavGroup | NavAction;

export interface NavSection {
  id: string;
  /** Título da seção; sem ele, a seção não tem cabeçalho. */
  label?: ReactNode;
  items: ReadonlyArray<NavItem>;
}

/**
 * A config única da navegação do app, lida pela Drawer e pela BottomNav. Só
 * itens navegáveis: o filtro por permissão é de quem monta a config.
 */
export type NavConfig = ReadonlyArray<NavSection>;

/** O estado do item, que o `itemProps` recebe. */
export interface NavItemState {
  /** A página aberta (o grupo, quando contém a página aberta). */
  active: boolean;
  disabled: boolean;
  /** 1: item da seção; 2: filho de grupo; 3: filho de grupo de dentro de grupo. */
  level: 1 | 2 | 3;
}

/** Props do elemento interativo do item (o link ou o botão). */
export type NavItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};

/**
 * Props do elemento interativo de cada item (o link, o botão do grupo ou da
 * ação, o item do flyout): pré-carregar a rota no hover, marcar para teste.
 * O kit vence nos atributos que ele mesmo põe (`aria-current`, `aria-disabled`,
 * `role`, `tabIndex`, `data-active`, `data-disabled`; `aria-current`,
 * `data-active` e `data-disabled` nunca vêm do app); `className` e `style`
 * somam; os eventos encadeiam (o do kit, o `onSelect` do item, o seu). O seu
 * `onClick` roda também no item desabilitado, que não age: confira
 * `state.disabled` antes de fazer efeito.
 *
 * @example
 * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
 */
export type NavItemPropsFn = (
  item: NavItem | NavChildItem,
  state: NavItemState,
) => NavItemDomProps | undefined;

export function isNavGroup(item: NavItem): item is NavGroup {
  return "children" in item;
}

export function isNavAction(item: NavItem | NavChildItem): item is NavAction {
  return "type" in item && item.type === "action";
}

export function isNavLink(item: NavItem): item is NavLink {
  return !isNavGroup(item) && !isNavAction(item);
}

/** Se o item tem filhos de segundo nível: o grupo de dentro de um grupo (o terceiro nível). */
export function isNavChildGroup(child: NavItem | NavChildItem): child is NavChildGroup {
  return "children" in child;
}

function isChildLink(child: NavChildItem): child is NavChildLink {
  return !("children" in child) && !isNavAction(child);
}

// Os links de um grupo, com os dos grupos de dentro, na ordem da config. As
// ações não são página, então ficam de fora.
function groupLinks(group: NavGroup | NavChildGroup): NavChildLink[] {
  const children: ReadonlyArray<NavChildItem> = group.children;
  return children.flatMap((child) => {
    if (isNavChildGroup(child)) return child.children.filter(isChildLink);
    return isChildLink(child) ? [child] : [];
  });
}

/**
 * O `id` do item da config que é a página aberta (`path`): o link, o filho
 * ou o neto de grupo de `href` mais longo que casa (`matchActivePath`). `undefined` se
 * nenhum casa.
 */
export function findActiveNavId(nav: NavConfig, path: string): string | undefined {
  const candidates: PathCandidate[] = [];
  for (const section of nav) {
    for (const item of section.items) {
      if (isNavGroup(item)) candidates.push(...groupLinks(item));
      else if (isNavLink(item)) candidates.push(item);
    }
  }
  return matchActivePath(candidates, path);
}

/** O motivo de um item desabilitado, quando é texto não vazio; senão `undefined`. */
export function disabledReason(disabled: boolean | string | undefined): string | undefined {
  return disabledReasonText(disabled);
}

/** Se a página aberta (`activeId`) é um dos filhos do grupo, ou um neto. */
export function groupContains(
  group: NavGroup | NavChildGroup,
  activeId: string | undefined,
): boolean {
  return activeId !== undefined && groupLinks(group).some((child) => child.id === activeId);
}

/** Onde o ícone aparece e em que estado, para o `navItemIcon`. */
export interface NavIconContext {
  /** O item é a página aberta (ou o grupo que a contém). */
  active: boolean;
  /** Na barra do celular (`BottomNav`): entram o `mobileIcon` e o `mobileActiveIcon`. */
  mobile?: boolean;
  /** `false` desliga a troca no ativo: vale o ícone do inativo. Padrão: `true`. */
  activeIcon?: boolean;
}

/**
 * O ícone que o item mostra, pela precedência de `NavItemIcons`. A regra
 * única de todas as peças da navegação.
 */
export function navItemIcon(
  item: NavItemIcons | NavChildItem,
  { active, mobile = false, activeIcon = true }: NavIconContext,
): ReactNode {
  // Os filhos de grupo não têm ícone: os campos ficam `undefined`.
  const icons = item as NavItemIcons;
  const idle = mobile ? (icons.mobileIcon ?? icons.icon) : icons.icon;
  if (!active || !activeIcon) return idle;
  if (mobile) return icons.mobileActiveIcon ?? icons.activeIcon ?? idle;
  return icons.activeIcon ?? idle;
}
