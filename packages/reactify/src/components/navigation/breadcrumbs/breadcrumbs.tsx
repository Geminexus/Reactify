import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../primitives/breadcrumb";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKit } from "../../../lib/kit-provider";

export interface BreadcrumbConfig {
  label: string;
  /** Link pronto. O último item é a página atual e ignora o `href`. */
  href?: string;
}

export interface BreadcrumbsProps {
  /** Os níveis da trilha, da raiz à página atual (o último item). */
  items: ReadonlyArray<BreadcrumbConfig>;
}

/**
 * Trilha de navegação a partir de links prontos; não conhece o router: o link
 * vem do `KitProvider` (sem ele, `<a href>`).
 */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const { linkRenderer: renderLink, messages } = useKit();
  return (
    <Breadcrumb aria-label={messages.breadcrumbs}>
      <BreadcrumbList className="text-ui sm:gap-2">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <Fragment key={`${index}-${item.label}`}>
              <BreadcrumbItem className="min-w-0">
                {isLast || !item.href ? (
                  // Sem teto próprio: a página atual só corta quando não cabe
                  // na linha (a trilha quebra antes de cortar).
                  <TruncatedText
                    text={item.label}
                    className="max-w-full rounded-sm focus-visible:focus-outline"
                    render={<BreadcrumbPage />}
                  />
                ) : (
                  // O link é o próprio texto cortado: trunca, recebe o foco e abre o
                  // tooltip com o nome inteiro.
                  <TruncatedText
                    text={item.label}
                    className="max-w-48 rounded-sm transition-colors hover:text-foreground focus-visible:focus-outline"
                    render={renderLink(item.href, item.label, {})}
                  />
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
