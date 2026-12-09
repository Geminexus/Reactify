import { useId, type ReactElement, type ReactNode } from "react";

import type { LinkRenderer, LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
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

const kitOwnedKeys = ["aria-current", "data-active", "data-disabled"] as const;

function isHandlerKey(key: string): boolean {
  return /^on[A-Z]/.test(key);
}

/**
 * Junta as props do kit às do `itemProps` do app: o kit vence nos atributos
 * que ele põe; `className` e `style` somam; os eventos encadeiam, o do kit
 * primeiro. `undefined` do kit não apaga o valor do app.
 */
export function mergeItemProps<K extends Dict>(
  kit: K,
  user: Dict | undefined,
  /** O `onSelect` do item: roda no clique depois do evento do kit e antes do `onClick` do app. */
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
  if (!user) return own as K & NavItemDomProps;
  const merged: Dict = { ...user };
  // O estado do item é só do kit: o app não marca `aria-current` nem `data-*` de estado.
  for (const key of kitOwnedKeys) delete merged[key];
  for (const [key, value] of Object.entries(own)) {
    const mine = user[key];
    if (value === undefined) continue;
    if (key === "className") merged.className = cn(value as string, mine as string | undefined);
    else if (key === "style") merged.style = { ...(mine as object), ...(value as object) };
    else if (isHandlerKey(key) && typeof value === "function" && typeof mine === "function") {
      merged[key] = (...args: unknown[]) => {
        (value as (...a: unknown[]) => void)(...args);
        (mine as (...a: unknown[]) => void)(...args);
      };
    } else merged[key] = value;
  }
  return merged as K & NavItemDomProps;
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
  return mergeItemProps(kit, itemProps?.(item, state) as Dict | undefined, select);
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
  const reasonId = useId();
  return (
    <a
      {...rest}
      role="link"
      aria-disabled="true"
      aria-describedby={reason ? reasonId : undefined}
      tabIndex={0}
      className={cn(className, "cursor-not-allowed opacity-50 hover:bg-transparent")}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
      {/* `hidden`: o motivo descreve o link, mas não entra no nome dele. */}
      {reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </a>
  );
}
