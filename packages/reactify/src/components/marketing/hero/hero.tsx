import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { Container, type ContainerWidth } from "../../shell/row/row";

/** As partes do `Hero` que aceitam classe em `classNames`. */
export const heroParts = [
  "backdrop",
  "container",
  "body",
  "eyebrow",
  "title",
  "description",
  "actions",
  "note",
  "media",
] as const;
export type HeroPart = (typeof heroParts)[number];

/** Os atributos `data-*` estáveis do `Hero`. */
export const heroStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["center", "split"],
    when: "A forma em vigor (`layout`).",
  },
  {
    part: "root",
    attr: "data-backdrop",
    values: ["none", "grid", "dots", "glow"],
    when: "O desenho de fundo (`backdrop`).",
  },
] as const satisfies readonly StateAttribute<HeroPart | "root">[];

export interface HeroProps
  extends Omit<ComponentPropsWithRef<"section">, "title" | "className">, KitCommonProps {
  /** Selo ou rótulo acima do título (um `Chip` "Novo", o nome do produto). */
  eyebrow?: ReactNode | undefined;
  /** A promessa da página, em uma frase. */
  title: ReactNode;
  /** Uma ou duas frases que explicam o título. */
  description?: ReactNode | undefined;
  /** As ações: a principal e, no máximo, uma secundária. */
  actions?: ReactNode | undefined;
  /** Texto pequeno abaixo das ações ("Sem cartão de crédito"). */
  note?: ReactNode | undefined;
  /** A imagem, a captura do produto ou uma peça viva. */
  media?: ReactNode | undefined;
  /**
   * A forma: `center` (texto centrado e a mídia embaixo) ou `split` (texto e
   * mídia lado a lado; empilha quando o contêiner estreita). Padrão: `"center"`.
   */
  layout?: "center" | "split" | undefined;
  /**
   * O desenho de fundo, que some para as bordas: `grid` (malha de fios),
   * `dots` (pontos) ou `glow` (um clarão suave da cor primária no topo).
   * Decorativo. Padrão: `"none"`.
   */
  backdrop?: "none" | "grid" | "dots" | "glow" | undefined;
  /** A largura do conteúdo (a do `Container`). Padrão: `"contained"`. */
  width?: ContainerWidth | undefined;
  /** O nível do título. Padrão: 1 (o título da página). */
  headingLevel?: 1 | 2 | 3 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`heroParts`). */
  classNames?: ClassNames<HeroPart> | undefined;
}

const backdropClasses = {
  grid: "bg-pattern-grid",
  dots: "bg-pattern-dots",
  glow: "bg-pattern-glow",
} as const;

/**
 * A abertura de uma página de apresentação: rótulo, título grande, descrição,
 * ações e a mídia, centrados ou lado a lado, com um desenho de fundo
 * opcional. O título usa o papel `hero` (fluido: cresce com a tela) e é o
 * `h1` da página por padrão.
 *
 * @example
 * <Hero
 *   title="Venda mais, com menos planilha"
 *   description="Pedidos, estoque e faturas num só lugar."
 *   actions={<Button href="/cadastro">Começar grátis</Button>}
 * />
 */
export function Hero(props: HeroProps) {
  const {
    eyebrow,
    title,
    description,
    actions,
    note,
    media,
    layout = "center",
    backdrop = "none",
    width = "contained",
    headingLevel = 1,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Hero", props);
  const Heading = `h${headingLevel}` as const;
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const center = layout === "center";
  const titleId = useId();
  return (
    <section
      {...rest}
      aria-labelledby={rest["aria-labelledby"] ?? titleId}
      data-slot="hero"
      data-layout={layout}
      data-backdrop={backdrop}
      className={cn("@container relative isolate w-full min-w-0 overflow-clip", className)}
    >
      {backdrop !== "none" && (
        <div
          aria-hidden
          data-slot="hero-backdrop"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10",
            backdropClasses[backdrop],
            classNames?.backdrop,
          )}
        />
      )}
      <Container
        width={width}
        className={cn(
          "flex gap-x-12 gap-y-12 py-16 @kit-md:py-24",
          center ? "flex-col items-center" : "flex-col @kit-lg:flex-row @kit-lg:items-center",
          classNames?.container,
        )}
      >
        <div
          data-slot="hero-body"
          className={cn(
            "flex min-w-0 flex-col gap-6",
            center ? "max-w-3xl items-center text-center" : "flex-1 items-start",
            classNames?.body,
          )}
        >
          {has(eyebrow) && (
            <div
              data-slot="hero-eyebrow"
              // O rótulo em texto usa o papel `label`; um nó (um `Chip`) fica como veio.
              className={cn(
                typeof eyebrow === "string" && "text-label text-primary-outline",
                classNames?.eyebrow,
              )}
            >
              {eyebrow}
            </div>
          )}
          <Heading
            id={titleId}
            data-slot="hero-title"
            className={cn("text-hero text-balance text-foreground", classNames?.title)}
          >
            {title}
          </Heading>
          {has(description) && (
            <p
              data-slot="hero-description"
              className={cn(
                "max-w-2xl text-lead text-pretty text-muted-foreground",
                classNames?.description,
              )}
            >
              {description}
            </p>
          )}
          {has(actions) && (
            <div
              data-slot="hero-actions"
              className={cn(
                "mt-2 flex flex-wrap items-center gap-3",
                center && "justify-center",
                classNames?.actions,
              )}
            >
              {actions}
            </div>
          )}
          {has(note) && (
            <p
              data-slot="hero-note"
              className={cn("text-meta text-muted-foreground", classNames?.note)}
            >
              {note}
            </p>
          )}
        </div>
        {has(media) && (
          <div
            data-slot="hero-media"
            className={cn(
              "min-w-0 *:block *:max-w-full",
              center ? "w-full max-w-5xl" : "w-full flex-1",
              classNames?.media,
            )}
          >
            {media}
          </div>
        )}
      </Container>
    </section>
  );
}
