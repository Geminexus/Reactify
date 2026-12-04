import { useId, type ReactElement, type ReactNode } from "react";

import type { LinkRenderer, LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { disabledReason, type NavChildLink, type NavLink } from "./nav";

/**
 * Desenha um `NavLink` ou `NavChildLink` (Drawer, rail e BottomNav): pelo
 * `linkRenderer` do kit, com `target` e o `rel` seguro de `_blank`.
 * Desabilitado, não chama o renderer: vira um `<a>` sem `href`, com
 * `aria-disabled="true"`, que segue focável (como manda o padrão de itens
 * desabilitados) e não navega. Com o motivo em texto, o link o ganha como
 * descrição acessível.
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
      onClick={(event) => event.preventDefault()}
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
