import type { ReactElement, ReactNode } from "react";

import type { LinkRenderer, LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { NavLink } from "./nav";

/**
 * Desenha um `NavLink` (Drawer, rail e BottomNav): pelo `linkRenderer` do
 * kit, com `target` e o `rel` seguro de `_blank`. Desabilitado, não chama o
 * renderer: vira um `<a>` sem `href`, com `aria-disabled="true"`, que segue
 * focável (como manda o padrão de itens desabilitados) e não navega.
 */
export function renderNavLink(
  renderLink: LinkRenderer,
  link: Pick<NavLink, "href" | "disabled" | "target">,
  content: ReactNode,
  props: LinkRenderProps,
): ReactElement {
  if (link.disabled) {
    return (
      <a
        {...props}
        role="link"
        aria-disabled="true"
        tabIndex={0}
        className={cn(props.className, "cursor-not-allowed opacity-50 hover:bg-transparent")}
        onClick={(event) => event.preventDefault()}
      >
        {content}
      </a>
    );
  }
  return renderLink(link.href, content, {
    ...props,
    ...(link.target ? { target: link.target } : {}),
    ...(link.target === "_blank" ? { rel: "noopener noreferrer" } : {}),
  });
}
