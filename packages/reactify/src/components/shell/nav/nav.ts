import type { ReactNode } from "react";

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
   * Item indisponível: fica visível com `aria-disabled="true"`, sem navegar.
   * Diga o motivo ao lado do item (na ajuda ou na página), não só no estilo.
   */
  disabled?: boolean;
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
  "data-testid"?: string;
}

/**
 * Grupo com filhos: abre um submenu (flyout ou acordeão). Ele mesmo não
 * navega; fica marcado como ativo quando um filho é a página aberta.
 */
export interface NavGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: number;
  children: ReadonlyArray<NavChildLink>;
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

/** Se a página aberta (`activeId`) é um dos filhos do grupo. */
export function groupContains(group: NavGroup, activeId: string | undefined): boolean {
  return activeId !== undefined && group.children.some((child) => child.id === activeId);
}
