import type { ComponentPropsWithRef, ReactNode } from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor, type KitDensity } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/** As partes da `Timeline` que aceitam classe em `classNames`. */
export const timelineParts = [
  "item",
  "marker",
  "line",
  "body",
  "title",
  "time",
  "description",
  "content",
] as const;
export type TimelinePart = (typeof timelineParts)[number];

/** Os atributos `data-*` estáveis da `Timeline`. */
export const timelineStates = [
  { part: "item", attr: "data-current", when: "O ponto em que a história está agora (`current`)." },
  { part: "item", attr: "data-pending", when: "Ainda não aconteceu (`pending`)." },
] as const satisfies readonly StateAttribute<TimelinePart | "root">[];

/** Um ponto da linha do tempo. */
export interface TimelineItem {
  /** Chave estável do ponto. */
  id: string;
  /** O que aconteceu ("Pedido enviado"). */
  title: ReactNode;
  /** Quando: um texto, ou um `RelativeTime`. */
  time?: ReactNode | undefined;
  /** O detalhe, em uma ou duas frases. */
  description?: ReactNode | undefined;
  /** Conteúdo livre abaixo (um anexo, um cartão, um comentário). */
  content?: ReactNode | undefined;
  /** O ícone dentro do marcador; sem ele, um ponto. */
  icon?: ReactNode | undefined;
  /** O tom do marcador: um tom do kit ou uma cor CSS. Padrão: o da linha (`color`). */
  color?: KitColor | undefined;
  /** O ponto de agora: o marcador ganha um anel e o item, `aria-current`. */
  current?: boolean | undefined;
  /** Ainda não aconteceu: marcador vazado e texto apagado (as próximas etapas de uma entrega). */
  pending?: boolean | undefined;
}

export interface TimelineProps
  extends Omit<ComponentPropsWithRef<"ol">, "children" | "color" | "className">, KitCommonProps {
  /** Os pontos, na ordem em que aparecem. */
  items: readonly TimelineItem[];
  /** O tom dos marcadores. Padrão: `"primary"`. */
  color?: KitColor | undefined;
  /** O tamanho do marcador: `sm` (ponto de 10px, histórico denso) ou `md` (28px, com ícone). Padrão: `"md"` com algum ícone, `"sm"` sem. */
  size?: "sm" | "md" | undefined;
  /**
   * O espaço entre os pontos: `compact` (registro denso), `default` ou
   * `comfortable`. Padrão: `"default"`.
   */
  density?: KitDensity | undefined;
  /** O nível do título de cada ponto, quando é título de navegação; sem ele, texto. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`timelineParts`). */
  classNames?: ClassNames<TimelinePart> | undefined;
}

const spacingClasses: Record<KitDensity, string> = {
  compact: "pb-3",
  default: "pb-6",
  comfortable: "pb-8",
};

const toneOf = (color: KitColor) =>
  isKitTone(color) ? `var(--${progressToneTokens[color]})` : color;

/**
 * Uma sequência de acontecimentos no tempo, ligados por uma linha: o
 * histórico de um pedido, a atividade de um cliente, as etapas de uma
 * entrega (com `current` no ponto de agora e `pending` no que falta). É uma
 * lista ordenada; cada ponto tem título, quando, detalhe e conteúdo livre.
 *
 * Para etapas que a pessoa percorre e preenche, use o `Stepper`.
 *
 * @example
 * <Timeline
 *   items={[
 *     { id: "pago", title: "Pagamento aprovado", time: "09:12" },
 *     { id: "enviado", title: "Pedido enviado", time: "14:40", current: true },
 *     { id: "entregue", title: "Entrega", pending: true },
 *   ]}
 * />
 */
export function Timeline(props: TimelineProps) {
  const {
    items,
    color = "primary",
    size: sizeProp,
    density = "default",
    headingLevel,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Timeline", props);
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const size = sizeProp ?? (items.some((item) => has(item.icon)) ? "md" : "sm");
  if (size === "sm" && items.some((item) => has(item.icon))) {
    warnOnce(
      'Timeline: `icon` não aparece com `size="sm"` (o marcador é um ponto). Use `size="md"` ou tire o `icon`.',
    );
  }
  const Title = headingLevel ? (`h${headingLevel}` as const) : "div";
  return (
    <ol
      {...rest}
      data-slot="timeline"
      className={cn("m-0 flex min-w-0 list-none flex-col p-0", className)}
    >
      {items.map((item, index) => {
        const last = index === items.length - 1;
        // O trecho que leva a um ponto que ainda não aconteceu é tracejado.
        const dashed = items[index + 1]?.pending === true;
        return (
          <li
            key={item.id}
            aria-current={item.current ? "step" : undefined}
            data-slot="timeline-item"
            data-current={item.current || undefined}
            data-pending={item.pending || undefined}
            className={cn("flex min-w-0 gap-3", classNames?.item)}
            style={{ ["--timeline-color" as string]: toneOf(item.color ?? color) }}
          >
            {/* A coluna do marcador: ele em cima e a linha até o próximo ponto. */}
            <div
              aria-hidden
              className={cn("flex shrink-0 flex-col items-center", size === "md" ? "w-7" : "w-2.5")}
            >
              <span
                data-slot="timeline-marker"
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
                  size === "md" ? "size-7" : "mt-[calc((1lh-0.625rem)/2)] size-2.5",
                  item.pending
                    ? "border-2 border-muted-foreground/50 bg-background text-muted-foreground"
                    : "bg-(--timeline-color) text-background",
                  item.current &&
                    "ring-4 ring-[color-mix(in_oklch,var(--timeline-color)_22%,transparent)]",
                  classNames?.marker,
                )}
              >
                {size === "md" && item.icon}
              </span>
              {!last && (
                <span
                  data-slot="timeline-line"
                  className={cn(
                    "my-1 w-0 flex-1 border-s border-muted-foreground/35",
                    dashed && "border-dashed",
                    classNames?.line,
                  )}
                />
              )}
            </div>
            <div
              data-slot="timeline-body"
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-1",
                size === "md" && "pt-1",
                !last && spacingClasses[density],
                classNames?.body,
              )}
            >
              <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <Title
                  data-slot="timeline-title"
                  className={cn(
                    "min-w-0 text-ui font-semibold",
                    item.pending ? "text-muted-foreground" : "text-foreground",
                    classNames?.title,
                  )}
                >
                  {item.title}
                </Title>
                {has(item.time) && (
                  <span
                    data-slot="timeline-time"
                    className={cn(
                      "shrink-0 text-meta text-muted-foreground tabular-nums",
                      classNames?.time,
                    )}
                  >
                    {item.time}
                  </span>
                )}
              </div>
              {has(item.description) && (
                <p
                  data-slot="timeline-description"
                  className={cn(
                    "m-0 text-body text-pretty text-muted-foreground",
                    classNames?.description,
                  )}
                >
                  {item.description}
                </p>
              )}
              {has(item.content) && (
                <div
                  data-slot="timeline-content"
                  className={cn("mt-2 min-w-0", classNames?.content)}
                >
                  {item.content}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
