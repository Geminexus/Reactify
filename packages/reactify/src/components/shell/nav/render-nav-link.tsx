import type { ReactElement, ReactNode } from "react";

import type { LinkRenderer, LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { mergeItemProps } from "../../../lib/item-props";
import { useReasonDescription } from "./nav-menu-items";
import {
  disabledReason,
  isNavAction,
  type NavChildItem,
  type NavChildLink,
  type NavItem,
  type NavItemDomProps,
  type NavItemPropsFn,
  type NavItemState,
  type NavLink,
} from "./nav";

type Dict = Record<string, unknown>;

// O estado do item é só do kit: o app não marca `aria-current` nem `data-*` de estado.
const kitOwnedKeys = ["aria-current", "data-active", "data-disabled"] as const;

/**
 * Junta as props do kit às do `itemProps` do app (`mergeItemProps` do kit),
 * com o `onSelect` do item no meio da cadeia do clique: depois do evento do
 * kit e antes do `onClick` do app.
 */
function mergeNavItemProps<K extends Dict>(
  kit: K,
  user: Dict | undefined,
  select?: () => void,
): K & NavItemDomProps {
  const own: Dict = { ...kit };
  if (select) {
    const before = kit.onClick as ((...a: unknown[]) => void) | undefined;
    own.onClick = (...args: unknown[]) => {
      before?.(...args);
      select();
    };
  }
  return mergeItemProps(own, user, kitOwnedKeys) as K & NavItemDomProps;
}

/** As props do `itemProps` para o item, já mescladas às do kit. */
export function withItemProps<K extends Dict>(
  kit: K,
  itemProps: NavItemPropsFn | undefined,
  item: NavItem | NavChildItem,
  state: NavItemState,
): K & NavItemDomProps {
  // O `onSelect` do link (não o da ação, que o botão chama) entra no meio da cadeia.
  const select =
    !isNavAction(item) && !item.disabled && "onSelect" in item ? item.onSelect : undefined;
  return mergeNavItemProps(kit, itemProps?.(item, state) as Dict | undefined, select);
}

/**
 * Desenha um `NavLink` ou `NavChildLink` (Drawer, rail e BottomNav): pelo
 * `linkRenderer` do kit, com `target` e o `rel` seguro de `_blank`. O
 * `onSelect` do item entra nas `props` por `withItemProps`.
 * Desabilitado, não chama o renderer: vira um `<a>` sem `href`, com
 * `aria-disabled="true"`, que segue focável (como manda o padrão de itens
 * desabilitados) e não navega (e o `withItemProps` não põe o `onSelect`). Com o motivo em texto,
 * o link o ganha como descrição acessível.
 */
export function renderNavLink(
  renderLink: LinkRenderer,
  link: Pick<NavLink | NavChildLink, "href" | "disabled" | "target">,
  content: ReactNode,
  props: LinkRenderProps,
): ReactElement {
  if (link.disabled) {
    return (
      <DisabledNavLink reason={disabledReason(link.disabled)} {...props}>
        {content}
      </DisabledNavLink>
    );
  }
  return renderLink(link.href, content, {
    ...props,
    ...(link.target ? { target: link.target } : {}),
    ...(link.target === "_blank" ? { rel: "noopener noreferrer" } : {}),
  });
}

// Componente (e não elemento solto) para ter o `useId` do motivo. Espalha o
// resto das props no `<a>`: o Tooltip que envolve o link injeta nele a ref e
// os ouvintes.
function DisabledNavLink({
  reason,
  className,
  children,
  onClick,
  ...rest
}: LinkRenderProps & { reason: string | undefined; children: ReactNode }) {
  const description = useReasonDescription(reason);
  return (
    <a
      {...rest}
      role="link"
      aria-disabled="true"
      aria-describedby={description.describedBy}
      tabIndex={0}
      className={cn(className, "cursor-not-allowed opacity-50 hover:bg-transparent")}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
      {description.text}
    </a>
  );
}
