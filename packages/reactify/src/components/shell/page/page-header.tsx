import type { ReactNode } from "react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { PageProps } from "./page";
import { hasContent, renderSlot } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { densityClass } from "../../../foundations/vocabulary";
import { cn } from "../../../lib/utils";

// Aparência do cabeçalho por valor de `headerVariant`.
const headerClasses = {
  plain: "border-b border-border pb-4",
  surface: "rounded-xl border border-border bg-card text-card-foreground",
} as const;

type HeaderProps = Pick<
  PageProps,
  | "breadcrumbs"
  | "title"
  | "meta"
  | "description"
  | "icon"
  | "actions"
  | "primaryAction"
  | "actionsPlacement"
  | "breadcrumbsPlacement"
  | "headerVariant"
  | "stickyHeader"
  | "classNames"
  | "slots"
>;

/** Se há o que desenhar dentro do `<header>`; sem isso, nem o fio aparece. */
export function hasPageHeader({
  title,
  meta,
  description,
  icon,
  actions,
  primaryAction,
  breadcrumbs,
  breadcrumbsPlacement = "top",
}: HeaderProps): boolean {
  return (
    hasContent(title) ||
    hasContent(meta) ||
    hasContent(description) ||
    hasContent(icon) ||
    Boolean(primaryAction) ||
    (actions?.length ?? 0) > 0 ||
    (hasContent(breadcrumbs) && breadcrumbsPlacement === "bottom")
  );
}

/**
 * O cabeçalho da `Page`: ícone, título, meta, descrição e ações, com a trilha
 * dentro dele quando `breadcrumbsPlacement` é `bottom`.
 */
export function PageHeader({
  breadcrumbs,
  title,
  meta,
  description,
  icon,
  actions,
  primaryAction,
  actionsPlacement = "title",
  breadcrumbsPlacement = "top",
  headerVariant = "plain",
  stickyHeader = false,
  classNames,
  slots,
}: HeaderProps) {
  const hasActions = Boolean(primaryAction) || (actions?.length ?? 0) > 0;
  const renderActions = (): ReactNode => (
    <ActionBar primaryAction={primaryAction} actions={actions} />
  );
  const actionsNode = hasActions
    ? renderSlot(slots?.actions, { renderActions }, renderActions)
    : null;

  return (
    <header
      data-slot="page-header"
      data-header-variant={headerVariant}
      className={cn(
        "flex flex-col gap-4",
        headerClasses[headerVariant],
        headerVariant === "surface" && densityClass(undefined, "block"),
        // Preso abaixo da app bar quando o documento rola (`--shell-sticky-top`
        // do `AppShell`); `0px` quando o `main` rola ou fora do shell.
        stickyHeader && "sticky top-[var(--shell-sticky-top,0px)] z-10",
        // Preso, o fundo sangra até as calhas da `Page` (`--page-gutter`; sozinho, 16px e 32px a partir de `md`) e
        // ganha respiro no topo: o que rola por baixo não aparece ao lado
        // nem acima do título. A margem negativa de cima cabe no `gap-5`.
        stickyHeader &&
          headerVariant === "plain" &&
          "-mt-3 bg-background pt-3 -mx-[var(--page-gutter,1rem)] px-[var(--page-gutter,1rem)] md:-mx-[var(--page-gutter,2rem)] md:px-[var(--page-gutter,2rem)]",
        classNames?.header,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {hasContent(icon) && (
            <span
              className={cn(
                "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground",
                classNames?.icon,
              )}
            >
              <IconSlot className="[&_svg:not([class*='size-'])]:size-4.5">{icon}</IconSlot>
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1">
            {/* Título longo em pt-BR quebra linha inteiro (sem corte); palavra
                comprida (id, nome de arquivo) quebra em qualquer ponto em vez
                de empurrar a largura. */}
            {hasContent(title) &&
              renderSlot(slots?.title, { title }, () => (
                <h1
                  className={cn(
                    "text-heading text-balance [overflow-wrap:anywhere] text-foreground",
                    classNames?.title,
                  )}
                >
                  {title}
                </h1>
              ))}
            {hasContent(meta) && (
              <div
                className={cn(
                  "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground",
                  classNames?.meta,
                )}
              >
                {meta}
              </div>
            )}
            {hasContent(description) &&
              renderSlot(slots?.description, { description }, () => (
                <p
                  className={cn(
                    "max-w-[70ch] text-body text-pretty [overflow-wrap:anywhere] text-muted-foreground",
                    classNames?.description,
                  )}
                >
                  {description}
                </p>
              ))}
          </div>
        </div>
        {actionsPlacement === "title" && hasContent(actionsNode) && (
          <div className={cn("shrink-0 sm:max-w-[50%]", classNames?.actions)}>{actionsNode}</div>
        )}
      </div>
      {actionsPlacement === "below" && hasContent(actionsNode) && (
        <div className={cn("flex justify-end", classNames?.actions)}>{actionsNode}</div>
      )}
      {breadcrumbsPlacement === "bottom" && hasContent(breadcrumbs) && (
        <div className={cn("border-t border-border pt-3", classNames?.breadcrumbs)}>
          {breadcrumbs}
        </div>
      )}
    </header>
  );
}
