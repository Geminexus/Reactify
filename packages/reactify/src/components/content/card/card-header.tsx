import type { ReactNode } from "react";

import type { CardPart, CardProps } from "./card";
import { CardTitleAction } from "./card-title-action";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { headingTag } from "../../../lib/heading";
import { KitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { surfaceProps } from "../../../foundations/vocabulary";

/*
 * O cabeçalho padrão do `Card`: o título (com o link ou o botão do cartão
 * clicável) e o apoio, e a caixa com o ícone e as ações do cabeçalho.
 */

// No cabeçalho, a `ActionBar` não recolhe (a caixa mede o conteúdo, não a linha).
const headerActionsDefaults: KitDefaults = { ActionBar: { overflowBelow: false } };

/**
 * O título e o apoio. Com `headingLevel`, o título é o heading do nível
 * (com o `id` que nomeia a seção); com `action`, leva o link ou o botão que se
 * estica sobre o cartão.
 */
export function CardTexts({
  title,
  subtitle,
  headingLevel,
  headingId,
  action,
  classNames,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  headingLevel: CardProps["headingLevel"];
  headingId: string;
  action?: { href?: string; onClick?: () => void; framed: boolean };
  classNames?: ClassNames<CardPart>;
}) {
  const Title = headingLevel ? headingTag(headingLevel) : "div";
  return (
    <>
      {hasContent(title) && (
        <Title
          id={headingLevel ? headingId : undefined}
          className={cn(
            "text-title text-balance [overflow-wrap:anywhere]",
            headingLevel && "text-foreground",
            classNames?.title,
          )}
        >
          {action ? <CardTitleAction {...action}>{title}</CardTitleAction> : title}
        </Title>
      )}
      {subtitle != null && (
        <div
          className={cn(
            "max-w-[70ch] text-meta text-pretty text-muted-foreground",
            classNames?.subtitle,
          )}
        >
          {subtitle}
        </div>
      )}
    </>
  );
}

// O conteúdo padrão do cabeçalho: ícone, título e apoio e, com
// `headerActions`, as ações ao lado. `raised` põe as ações acima do link
// esticado do cartão clicável.
export function CardHeaderContent({
  texts,
  prependIcon,
  headerActions,
  raised,
  centered,
  classNames,
}: {
  texts: ReactNode;
  prependIcon: ReactNode;
  headerActions: ReactNode;
  raised: boolean;
  centered: boolean;
  classNames?: ClassNames<CardPart>;
}) {
  const icon = prependIcon != null && (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md [&_svg:not([class*='size-'])]:size-5",
        surfaceProps("tonal", "primary", { interactive: false }).className,
        classNames?.prependIcon,
      )}
    >
      {prependIcon}
    </span>
  );
  const textBlock = (
    <div className={cn("flex min-w-0 flex-col gap-1", centered && "items-center")}>{texts}</div>
  );
  const lead = icon ? (
    <div className={cn("flex min-w-0 gap-3", centered ? "flex-col items-center" : "items-start")}>
      {icon}
      {textBlock}
    </div>
  ) : (
    textBlock
  );
  if (headerActions == null) return icon ? lead : texts;
  return (
    <>
      {lead}
      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          raised && "relative z-1",
          classNames?.headerActions,
        )}
      >
        {/* A caixa das ações tem o tamanho delas: a `ActionBar` aqui se
            veria sempre estreita e recolheria. A prop da instância vence. */}
        <KitDefaults value={headerActionsDefaults}>{headerActions}</KitDefaults>
      </div>
    </>
  );
}
