import { ActionButton } from "../../actions/action-bar/action-button";
import { useInsideCard } from "../../content/card/card-context";
import { headingTag } from "../../../lib/heading";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "../../../primitives/empty";
import type { EmptyFrame, EmptyStateProps } from "./empty-state";

/**
 * O que a peça que desenha o vazio passa, além das props públicas. Interno:
 * o `EmptyState` passa `empty-state`; o `QueryState`, `query-state`.
 */
export interface EmptyStateViewProps extends EmptyStateProps {
  /** O `data-slot` da raiz, que as props nativas não trocam. */
  rootSlot: string;
  /** O estilo do botão da ação antes do `slotProps` (padrão: `flat`, na cor da ação). */
  actionLook?: { variant: "flat" | "outlined"; color: "primary" | "neutral" | "destructive" };
}

// O fio fica na raiz; o recuo, no corpo, porque segue a largura da raiz
// (contêiner). Sem fio, o vazio não precisa de recuo lateral (dentro de um
// `Card`, o corpo já recua) e encolhe a altura; com fio, o quadro respira,
// menos quando estreito.
const frameClass: Record<EmptyFrame, { root: string; body: string }> = {
  none: { root: "border-0", body: "px-0 py-6 @kit-sm:py-8" },
  solid: { root: "border border-solid", body: "px-6 py-10 @kit-sm:p-12" },
  dashed: { root: "border border-dashed", body: "px-6 py-10 @kit-sm:p-12" },
};

/** O desenho do vazio, com o `data-slot` da raiz dado pela peça. Interno. */
export function EmptyStateView({ rootSlot, actionLook, ...allProps }: EmptyStateViewProps) {
  const insideCard = useInsideCard();
  const {
    icon,
    title,
    description,
    action,
    frame: ownFrame,
    layout = "block",
    headingLevel,
    className,
    classNames,
    slotProps,
    children,
    ...native
  } = useKitDefaults("EmptyState", allProps);
  const frame = ownFrame ?? (insideCard ? "none" : "solid");
  const Title = headingLevel ? headingTag(headingLevel) : "div";
  const showAction = action !== undefined && action.show !== false;
  // A ação destrutiva fica na cor destrutiva com qualquer estilo de base.
  const look = {
    variant: actionLook?.variant ?? "flat",
    color: action?.destructive ? "destructive" : (actionLook?.color ?? "primary"),
  } as const;
  if (layout === "inline") {
    // Uma linha apagada: o título e a descrição em sequência, a ação como
    // link de texto; sem quadro, sem destaque e sem título de navegação.
    return (
      <div
        {...native}
        data-slot={rootSlot}
        data-layout="inline"
        className={cn(
          "motion-fade-in flex flex-wrap items-center gap-x-2 gap-y-1 py-2 text-ui text-muted-foreground",
          className,
        )}
      >
        {icon != null && (
          <IconSlot
            slot="empty-state-icon"
            className={cn("shrink-0 [&_svg:not([class*='size-'])]:size-4", classNames?.icon)}
          >
            {icon}
          </IconSlot>
        )}
        <p className="min-w-0 text-pretty">
          {title != null && (
            <span data-slot="empty-state-title" className={classNames?.title}>
              {title}
            </span>
          )}
          {title != null && description != null && " "}
          {description != null && (
            <span data-slot="empty-state-description" className={classNames?.description}>
              {description}
            </span>
          )}
        </p>
        {(showAction || children != null) && (
          <span data-slot="empty-state-content" className={cn("contents", classNames?.content)}>
            {showAction && (
              <ActionButton
                action={action}
                variant="text"
                color={action?.destructive ? "destructive" : "primary"}
                size="sm"
                className={classNames?.action}
                buttonProps={slotProps?.action}
              />
            )}
            {children}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      {...native}
      data-slot={rootSlot}
      data-frame={frame}
      data-layout="block"
      className={cn(
        // Cresce e centraliza no pai flex em coluna, como o `Empty` do
        // primitivo. Contêiner não tem largura de conteúdo: num pai que
        // encolhe ao conteúdo, o mínimo é 16rem (ou a largura do contêiner
        // de fora, se menor), para o vazio não ir a largura 0.
        "@container motion-fade-in flex w-full min-w-[min(16rem,100cqi)] flex-1 flex-col rounded-xl",
        frameClass[frame].root,
        className,
      )}
    >
      <Empty data-slot="empty-state-body" className={cn("border-0", frameClass[frame].body)}>
        <EmptyHeader data-slot="empty-state-header">
          {icon != null && (
            <EmptyMedia data-slot="empty-state-icon" variant="icon" className={classNames?.icon}>
              <IconSlot className="[&_svg:not([class*='size-'])]:size-6">{icon}</IconSlot>
            </EmptyMedia>
          )}
          {title != null && (
            <Title
              data-slot="empty-state-title"
              className={cn("text-title text-balance text-foreground", classNames?.title)}
            >
              {title}
            </Title>
          )}
          {description != null && (
            <EmptyDescription
              data-slot="empty-state-description"
              className={cn("text-meta text-pretty", classNames?.description)}
            >
              {description}
            </EmptyDescription>
          )}
        </EmptyHeader>
        {(showAction || children != null) && (
          <EmptyContent data-slot="empty-state-content" className={classNames?.content}>
            {showAction && (
              <ActionButton
                action={action}
                variant={look.variant}
                color={look.color}
                className={classNames?.action}
                buttonProps={slotProps?.action}
              />
            )}
            {children}
          </EmptyContent>
        )}
      </Empty>
    </div>
  );
}
