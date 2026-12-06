import type { ReactNode } from "react";

import { matchActivePath, type PathCandidate } from "../../../lib/active-path";
import { disabledReasonText } from "../../../lib/disabled-reason";

/** Link de primeiro nível da navegação. */
export interface NavLink {
  /** Chave estável; o kit compara o `activeId` com ela. */
  id: string;
  label: string;
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  href: string;
  /** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */
  badge?: number;
  /**
   * Casa só o caminho igual ao `href` (com `currentPath`), não as páginas
   * dentro dele. Padrão: casa também `href/...`.
   */
  exact?: boolean;
  /**
   * Item indisponível: fica visível com `aria-disabled="true"`, sem navegar e
   * nunca ativo. Em texto, é o motivo: o leitor de tela o lê como descrição
   * e a drawer aberta e o rail o mostram numa dica.
   */
  disabled?: boolean | string;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** `true` põe o link na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /** Vai no `<a>` do link. */
  "data-testid"?: string;
}

/** Link dentro de um grupo (submenu): sem ícone. */
export interface NavChildLink {
  id: string;
  label: string;
  href: string;
  badge?: number;
  /** Casa só o caminho igual ao `href` (ver `NavLink.exact`). */
  exact?: boolean;
  /** Indisponível, com o motivo em texto (ver `NavLink.disabled`). */
  disabled?: boolean | string;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  "data-testid"?: string;
}

/**
 * Grupo dentro de um grupo (o terceiro nível): sem ícone e só com links, que
 * não descem mais. Abre como o grupo de cima: painel embaixo no acordeão e
 * submenu ao lado no flyout. Não navega; fica ativo quando um filho é a
 * página aberta.
 */
export interface NavChildGroup {
  id: string;
  label: string;
  badge?: number;
  children: ReadonlyArray<NavChildLink>;
  /** Vai no botão que abre o grupo. */
  "data-testid"?: string;
}

/** O que vai dentro de um grupo: um link ou um grupo de links (o terceiro nível). */
export type NavChildItem = NavChildLink | NavChildGroup;

/**
 * Grupo com filhos: abre um submenu (flyout ou acordeão). Ele mesmo não
 * navega; fica marcado como ativo quando um filho (ou um neto, num
 * `NavChildGroup`) é a página aberta.
 */
export interface NavGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: number;
  children: ReadonlyArray<NavChildItem>;
  /** Vai no botão que abre o grupo. */
  "data-testid"?: string;
}

/**
 * Item que executa algo em vez de navegar (sair, trocar de conta): um
 * `button` na lista e no rail. A `BottomNav` só mostra links `mobile`.
 */
export interface NavAction {
  type: "action";
  id: string;
  label: string;
  icon?: ReactNode;
  /** Chamado no clique e no Enter. */
  onSelect: () => void;
  /** Vai no `<button>` da ação. */
  "data-testid"?: string;
}

export type NavItem = NavLink | NavGroup | NavAction;

export interface NavSection {
  id: string;
  /** Título da seção; sem ele, a seção não tem cabeçalho. */
  label?: string;
  items: ReadonlyArray<NavItem>;
}

/**
 * A config única da navegação do app, lida pela Drawer e pela BottomNav. Só
 * itens navegáveis: o filtro por permissão é de quem monta a config.
 */
export type NavConfig = ReadonlyArray<NavSection>;

export function isNavGroup(item: NavItem): item is NavGroup {
  return "children" in item;
}

export function isNavAction(item: NavItem): item is NavAction {
  return "type" in item && item.type === "action";
}

export function isNavLink(item: NavItem): item is NavLink {
  return !isNavGroup(item) && !isNavAction(item);
}

/** Se o filho de um grupo é um grupo de links (o terceiro nível). */
export function isNavChildGroup(child: NavChildItem): child is NavChildGroup {
  return "children" in child;
}

// Os links de um grupo, com os dos grupos de dentro, na ordem da config.
function groupLinks(group: NavGroup | NavChildGroup): NavChildLink[] {
  return group.children.flatMap((child) => (isNavChildGroup(child) ? child.children : [child]));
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
