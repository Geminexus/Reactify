import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";

import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/** As partes do `Feature` que aceitam classe em `classNames`. */
export const featureParts = ["icon", "body", "title", "description", "link"] as const;
export type FeaturePart = (typeof featureParts)[number];

/** Os atributos `data-*` estáveis do `Feature`. */
export const featureStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["vertical", "horizontal"],
    when: "A forma em vigor (`layout`).",
  },
] as const satisfies readonly StateAttribute<FeaturePart | "root">[];

export interface FeatureProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "color" | "className">, KitCommonProps {
  /** O ícone do recurso, num quadro tonal. */
  icon?: ReactNode | undefined;
  /** O nome do recurso. */
  title: ReactNode;
  /** Uma ou duas frases sobre ele. */
  description?: ReactNode | undefined;
  /** Com `href`, o título vira link e o bloco inteiro fica clicável. */
  href?: string | undefined;
  /** Conteúdo livre abaixo da descrição (uma lista, um "Saiba mais"). */
  children?: ReactNode | undefined;
  /** O ícone em cima (`vertical`) ou ao lado do texto (`horizontal`). Padrão: `"vertical"`. */
  layout?: "vertical" | "horizontal" | undefined;
  /** O tom do quadro do ícone: um tom do kit ou uma cor CSS. Padrão: `"primary"`. */
  color?: KitColor | undefined;
  /** Texto centrado (só no `vertical`). Padrão: `false`. */
  centered?: boolean | undefined;
  /** O nível do título. Padrão: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`featureParts`). */
  classNames?: ClassNames<FeaturePart> | undefined;
}

// O quadro do ícone: o par tonal de cada tom (fundo suave e texto com contraste).
const toneClasses: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  neutral: "bg-muted text-foreground",
  info: "bg-state-info text-state-info-foreground",
  progress: "bg-state-progress text-state-progress-foreground",
  success: "bg-state-success text-state-success-foreground",
  warning: "bg-state-warning text-state-warning-foreground",
  danger: "bg-state-danger text-state-danger-foreground",
  destructive: "bg-destructive/10 text-destructive",
};

/**
 * Um recurso, benefício ou passo: ícone num quadro tonal, título e uma
 * frase. Vários deles numa `Grid` formam a seção de recursos de uma página
 * de apresentação ou o "como funciona" de uma tela vazia. Sem moldura: para
 * o bloco com quadro, ponha-o dentro de um `Card`.
 *
 * @example
 * <Feature icon={<TruckIcon aria-hidden />} title="Entrega rastreada" description="Cada pedido com o status em tempo real." />
 */
export function Feature(props: FeatureProps) {
  const {
    icon,
    title,
    description,
    href,
    children,
    layout = "vertical",
    color = "primary",
    centered = false,
    headingLevel = 3,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Feature", props);
  const { linkRenderer } = useKit();
  const Heading = `h${headingLevel}` as const;
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const center = centered && layout === "vertical";
  const tone = isKitTone(color);
  return (
    <div
      {...rest}
      data-slot="feature"
      data-layout={layout}
      className={cn(
        "group/feature relative flex min-w-0 gap-4",
        layout === "vertical" ? "flex-col" : "flex-row",
        center && "items-center text-center",
        href !== undefined &&
          "rounded-lg has-[[data-slot=feature-link]:focus-visible]:focus-outline",
        className,
      )}
    >
      {has(icon) && (
        <span
          aria-hidden
          data-slot="feature-icon"
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-5",
            tone
              ? toneClasses[color]
              : "bg-[color-mix(in_oklch,var(--feature-color)_14%,transparent)] text-[color-mix(in_oklch,var(--feature-color)_70%,var(--foreground))]",
            href !== undefined &&
              "transition-transform duration-(--duration-base) ease-enter motion-safe:group-hover/feature:-translate-y-0.5",
            classNames?.icon,
          )}
          style={tone ? undefined : ({ "--feature-color": color } as CSSProperties)}
        >
          {icon}
        </span>
      )}
      <div
        data-slot="feature-body"
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1.5",
          center && "items-center",
          classNames?.body,
        )}
      >
        <Heading
          data-slot="feature-title"
          className={cn("text-title text-foreground", classNames?.title)}
        >
          {href !== undefined
            ? linkRenderer(href, title, {
                "data-slot": "feature-link",
                // O link cobre o bloco inteiro: a área de clique é o recurso todo.
                className: cn(
                  "outline-none after:absolute after:inset-0 group-hover/feature:underline underline-offset-4",
                  classNames?.link,
                ),
              })
            : title}
        </Heading>
        {has(description) && (
          <p
            data-slot="feature-description"
            className={cn("text-body text-pretty text-muted-foreground", classNames?.description)}
          >
            {description}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
