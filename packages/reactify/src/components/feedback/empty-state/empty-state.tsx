import type { ComponentPropsWithRef, ReactNode } from "react";

import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { useInsideCard } from "../../content/card/card-context";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { headingTag } from "../../../lib/heading";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "../../../primitives/empty";

/** A ação do vazio é uma `ActionConfig`; o `id` não serve (só há uma ação). */
export type EmptyAction = IdlessAction;

/**
 * A moldura do vazio. `solid`: fio de 1px. `dashed`: tracejada (lê como área
 * de soltar). `none`: sem fio.
 */
export type EmptyFrame = "none" | "solid" | "dashed";

/** As partes do EmptyState que aceitam classe em `classNames`. */
export const emptyStateParts = ["icon", "title", "description", "action", "content"] as const;
export type EmptyStatePart = (typeof emptyStateParts)[number];

/** Os `data-*` de estado do EmptyState. */
export const emptyStateStates = [
  {
    part: "root",
    attr: "data-frame",
    values: ["none", "solid", "dashed"],
    when: "A moldura em vigor: a prop, o padrão ou a do contexto (sem moldura dentro de um `Card`).",
  },
] as const satisfies readonly StateAttribute<EmptyStatePart>[];

/**
 * As props do EmptyState. As nativas de `div` (`id`, `role`, `data-*`,
 * eventos, `ref`) vão à raiz.
 */
export interface EmptyStateProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "children">, KitCommonProps {
  /** Ícone ou ilustração acima do título. Decorativo. */
  icon?: ReactNode;
  /** O que falta ("Nenhum pedido hoje"). */
  title: ReactNode;
  /** Por quê e o que fazer. Vai num `div`: aceita bloco (lista, link). */
  description?: ReactNode;
  /** A ação que resolve (uma `ActionConfig` sem `id`): botão, ou link com `href`. */
  action?: EmptyAction;
  /**
   * Moldura (`EmptyFrame`). Padrão: `none` dentro de um `Card` (quadro dentro
   * de quadro não), `solid` fora; `dashed` só quando pedida (área de soltar).
   */
  frame?: EmptyFrame;
  /**
   * Nível do título (`h1`…`h6`), para ele entrar na navegação por títulos; a
   * página 404 do app usa `1`. Sem ele, o título é um `div`.
   */
  headingLevel?: HeadingLevel;
  /** Classes por parte (`emptyStateParts`); `content` é a faixa da ação e do conteúdo extra. */
  classNames?: ClassNames<EmptyStatePart>;
  /** Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). */
  children?: ReactNode;
}

// Sem fio, o vazio não precisa de recuo lateral (dentro de um `Card`, o corpo
// já recua) e encolhe a altura; com fio, o quadro respira, menos no celular.
const frameClass: Record<EmptyFrame, string> = {
  none: "border-0 px-0 py-6 sm:py-8",
  solid: "border border-solid px-6 py-10 sm:p-12",
  dashed: "border border-dashed px-6 py-10 sm:p-12",
};

/**
 * Estado vazio fora de uma busca: o que falta, por quê e a ação que resolve.
 * É o mesmo desenho do vazio e do erro do `QueryState`, da `List` e da
 * `DataTable`; a chave `EmptyState` do `KitDefaults` vale para todos.
 *
 * @example
 * <EmptyState title="Nenhum pedido hoje" />
 *
 * @example
 * <EmptyState
 *   icon={<InboxIcon aria-hidden />}
 *   title="Nenhum pedido hoje"
 *   description="Os pedidos aparecem aqui assim que entram."
 *   action={{ label: "Novo pedido", icon: <PlusIcon aria-hidden />, href: "/pedidos/novo" }}
 *   headingLevel={2}
 * />
 *
 * Sem papel próprio: o vazio não interrompe o leitor de tela. Quem desenha um
 * erro passa `role="alert"`. A moldura em vigor sai em `data-frame`
 * (`emptyStateStates`).
 */
export function EmptyState(allProps: EmptyStateProps) {
  const insideCard = useInsideCard();
  const {
    icon,
    title,
    description,
    action,
    frame: ownFrame,
    headingLevel,
    className,
    classNames,
    children,
    ...native
  } = useKitDefaults("EmptyState", allProps);
  const frame = ownFrame ?? (insideCard ? "none" : "solid");
  const Title = headingLevel ? headingTag(headingLevel) : "div";
  const showAction = action !== undefined && action.show !== false;
  return (
    <Empty
      data-slot="empty-state"
      data-frame={frame}
      {...native}
      className={cn("motion-fade-in", frameClass[frame], className)}
    >
      <EmptyHeader data-slot="empty-state-header">
        {icon != null && (
          <EmptyMedia data-slot="empty-state-icon" variant="icon" className={classNames?.icon}>
            <IconSlot className="[&_svg:not([class*='size-'])]:size-6">{icon}</IconSlot>
          </EmptyMedia>
        )}
        <Title
          data-slot="empty-state-title"
          className={cn("text-title text-balance text-foreground", classNames?.title)}
        >
          {title}
        </Title>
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
              variant="flat"
              color={action.destructive ? "destructive" : "primary"}
              className={classNames?.action}
            />
          )}
          {children}
        </EmptyContent>
      )}
    </Empty>
  );
}
