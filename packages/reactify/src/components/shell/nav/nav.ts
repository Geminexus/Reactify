import type { ReactNode } from "react";

/** Link de primeiro nível da navegação. */
export interface NavLink {
  /** Chave estável; o kit compara o `activeId` com ela. */
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  /** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */
  badge?: number;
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
  icon: ReactNode;
  badge?: number;
  children: ReadonlyArray<NavChildLink>;
  /** Vai no botão que abre o grupo. */
  "data-testid"?: string;
}

export type NavItem = NavLink | NavGroup;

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

/** Se a página aberta (`activeId`) é um dos filhos do grupo. */
export function groupContains(group: NavGroup, activeId: string | undefined): boolean {
  return activeId !== undefined && group.children.some((child) => child.id === activeId);
}
