import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../primitives/breadcrumb";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";

export interface BreadcrumbConfig {
  label: string;
  /** Link pronto. O último item é a página atual e ignora o `href`. */
  href?: string;
}

export interface BreadcrumbsProps {
  /** Os níveis da trilha, da raiz à página atual (o último item). */
  items: ReadonlyArray<BreadcrumbConfig>;
  /** Classes extras na raiz da trilha (o `nav`). */
  className?: string;
  /**
   * Classes por parte (`breadcrumbsParts`): `list` (a lista), `item` (cada
   * `li` de nível), `link` (os níveis com link), `current` (a página atual) e
   * `separator` (o separador entre níveis). O `list` troca o espaçamento a
   * partir de `sm` (640px): para vencer, use a mesma variante (`sm:gap-4`).
   */
  classNames?: ClassNames<BreadcrumbsPart>;
}

/** As partes do Breadcrumbs que aceitam classe em `classNames`. */
export const breadcrumbsParts = ["list", "item", "link", "current", "separator"] as const;
export type BreadcrumbsPart = (typeof breadcrumbsParts)[number];

/**
 * Trilha de navegação a partir de links prontos; não conhece o router: o link
 * vem do `KitProvider` (sem ele, `<a href>`).
 *
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Breadcrumbs`) e somam às da instância.
 */
export function Breadcrumbs(allProps: BreadcrumbsProps) {
  const { items, className, classNames } = useKitDefaults("Breadcrumbs", allProps);
  const { linkRenderer: renderLink, messages } = useKit();
  return (
    <Breadcrumb aria-label={messages.breadcrumbs} className={className}>
      <BreadcrumbList className={cn("text-ui sm:gap-2", classNames?.list)}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <Fragment key={`${index}-${item.label}`}>
              <BreadcrumbItem className={cn("min-w-0", classNames?.item)}>
                {isLast || !item.href ? (
                  // Sem teto próprio: a página atual só corta quando não cabe
                  // na linha (a trilha quebra antes de cortar).
                  <TruncatedText
                    text={item.label}
                    className={cn(
                      "max-w-full rounded-sm focus-visible:focus-outline",
                      classNames?.current,
                    )}
                    render={<BreadcrumbPage />}
                  />
                ) : (
                  // O link é o próprio texto cortado: trunca, recebe o foco e abre o
                  // tooltip com o nome inteiro.
                  <TruncatedText
                    text={item.label}
                    className={cn(
                      "max-w-48 rounded-sm transition-colors hover:text-foreground focus-visible:focus-outline",
                      classNames?.link,
                    )}
                    render={renderLink(item.href, item.label, {})}
                  />
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator className={classNames?.separator} />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
