import { useState, type ReactNode } from "react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { PageProps } from "./page";
import { useHeaderStuck } from "./use-header-stuck";
import { hasContent, renderSlot } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { headingTag } from "../../../lib/heading";
import { densityClass } from "../../../foundations/vocabulary";
import { useBreakpoint } from "../../../lib/use-display";
import { cn } from "../../../lib/utils";

// Aparência do cabeçalho por valor de `headerVariant`; o fio do `plain` sai
// do `divider`.
const headerClasses = {
  plain: "pb-4",
  surface: "rounded-xl border border-border bg-card text-card-foreground",
} as const;

type HeaderProps = Pick<
  PageProps,
  | "breadcrumbs"
  | "eyebrow"
  | "back"
  | "title"
  | "meta"
  | "description"
  | "headingLevel"
  | "icon"
  | "actions"
  | "primaryAction"
  | "actionsPlacement"
  | "breadcrumbsPlacement"
  | "headerVariant"
  | "divider"
  | "stickyHeader"
  | "classNames"
  | "slots"
  | "slotProps"
>;

/** Se há o que desenhar dentro do `<header>`; sem isso, nem o fio aparece. */
export function hasPageHeader({
  title,
  eyebrow,
  back,
  meta,
  description,
  icon,
  actions,
  primaryAction,
  breadcrumbs,
  breadcrumbsPlacement = "top",
  slots,
}: HeaderProps): boolean {
  return (
    // O `slots.header` sozinho já monta o cabeçalho; `null` é "sem conteúdo".
    typeof slots?.header === "function" ||
    hasContent(slots?.header) ||
    hasContent(title) ||
    hasContent(eyebrow) ||
    Boolean(back) ||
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
 * dentro dele quando `breadcrumbsPlacement` é `bottom`. O `slots.header` troca
 * o conteúdo inteiro e mantém o `<header>` do kit (preso no topo com
 * `stickyHeader`, a sangria até as calhas e a aparência do `headerVariant`).
 */
export function PageHeader({
  breadcrumbs,
  title,
  eyebrow,
  back,
  meta,
  description,
  headingLevel,
  icon,
  actions,
  primaryAction,
  actionsPlacement = "title",
  breadcrumbsPlacement = "top",
  headerVariant = "plain",
  divider = "line",
  stickyHeader = false,
  classNames,
  slots,
  slotProps,
}: HeaderProps) {
  const { linkRenderer: renderLink, messages } = useKit();
  const [element, setElement] = useState<HTMLElement | null>(null);
  const stuck = useHeaderStuck(element, stickyHeader);
  const hasActions = Boolean(primaryAction) || (actions?.length ?? 0) > 0;
  // Ao lado do título (a partir de `sm`, onde o cabeçalho vira linha), a
  // caixa das ações mede o conteúdo, não a linha: a barra se veria sempre
  // estreita e recolheria tudo. Lá ela não recolhe pela largura (como no
  // `headerActions` do `Card`); no celular, a barra desce para a linha toda e
  // recolhe como sempre. O `slotProps` vence.
  const besideTitle = useBreakpoint("sm") && actionsPlacement === "title";
  const barProps = {
    ...slotProps?.actionBar,
    overflowBelow: slotProps?.actionBar?.overflowBelow ?? (besideTitle ? false : undefined),
  };
  const renderActions = (): ReactNode => (
    <ActionBar {...barProps} primaryAction={primaryAction} actions={actions} />
  );
  const actionsNode = hasActions
    ? renderSlot(slots?.actions, { renderActions }, renderActions)
    : null;
  const Title = headingLevel ? headingTag(headingLevel) : "h1";
  const innerBreadcrumbs = breadcrumbsPlacement === "bottom" ? breadcrumbs : undefined;
  // O voltar: o destino e o rótulo (o das mensagens quando só vem o destino).
  const backTarget = typeof back === "string" ? { href: back } : back;
  const backLink = backTarget
    ? renderLink(
        backTarget.href,
        <>
          <KitIcon name="prev" className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{backTarget.label ?? messages.back}</span>
        </>,
        {
          "data-slot": "page-back",
          className: cn(
            // Alvo de toque inteiro no celular (44px), com o texto alinhado à
            // coluna do título: a margem negativa compensa o respiro do alvo.
            "-my-2 -ms-1 inline-flex min-h-11 max-w-full items-center gap-1 self-start rounded-sm pe-2 text-ui font-medium text-muted-foreground sm:min-h-9",
            "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline",
            classNames?.back,
          ),
        },
      )
    : null;

  const renderDefault = (): ReactNode => (
    <>
      {backLink}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {hasContent(icon) && (
            <span
              data-slot="page-icon"
              className={cn(
                "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground",
                classNames?.icon,
              )}
            >
              <IconSlot className="[&_svg:not([class*='size-'])]:size-4.5">{icon}</IconSlot>
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1">
            {hasContent(eyebrow) && (
              <div
                data-slot="page-eyebrow"
                className={cn("text-label text-muted-foreground", classNames?.eyebrow)}
              >
                {eyebrow}
              </div>
            )}
            {/* Título longo em pt-BR quebra linha inteiro (sem corte); palavra
                comprida (id, nome de arquivo) quebra em qualquer ponto em vez
                de empurrar a largura. */}
            {hasContent(title) &&
              renderSlot(slots?.title, { title }, () => (
                <Title
                  data-slot="page-title"
                  className={cn(
                    // O `h1` da tela tem papel próprio (`display`), acima do
                    // `h2` das seções; o título rebaixado fica no `heading`.
                    Title === "h1" ? "text-display" : "text-heading",
                    "text-balance [overflow-wrap:anywhere] text-foreground",
                    classNames?.title,
                  )}
                >
                  {title}
                </Title>
              ))}
            {hasContent(meta) && (
              <div
                data-slot="page-meta"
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
                <div
                  data-slot="page-description"
                  className={cn(
                    "max-w-[70ch] text-body text-pretty [overflow-wrap:anywhere] text-muted-foreground",
                    classNames?.description,
                  )}
                >
                  {description}
                </div>
              ))}
          </div>
        </div>
        {actionsPlacement === "title" && hasContent(actionsNode) && (
          <div
            data-slot="page-actions"
            className={cn("shrink-0 sm:max-w-[50%]", classNames?.actions)}
          >
            {actionsNode}
          </div>
        )}
      </div>
      {actionsPlacement === "below" && hasContent(actionsNode) && (
        <div data-slot="page-actions" className={cn("flex justify-end", classNames?.actions)}>
          {actionsNode}
        </div>
      )}
      {hasContent(innerBreadcrumbs) && (
        <div
          data-slot="page-breadcrumbs"
          className={cn("border-t border-border pt-3", classNames?.breadcrumbs)}
        >
          {innerBreadcrumbs}
        </div>
      )}
    </>
  );

  return (
    <header
      ref={setElement}
      data-slot="page-header"
      data-header-variant={headerVariant}
      data-stuck={stuck || undefined}
      className={cn(
        "flex flex-col gap-4",
        headerClasses[headerVariant],
        headerVariant === "plain" && divider === "line" && "border-b border-border",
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
      {renderSlot(
        slots?.header,
        {
          renderDefault,
          title,
          description,
          meta,
          icon,
          breadcrumbs: innerBreadcrumbs,
          // As ações já resolvidas: a barra do kit ou o `slots.actions`.
          renderActions: () => actionsNode,
          stuck,
        },
        renderDefault,
      )}
    </header>
  );
}
