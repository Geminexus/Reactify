import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { Container, type ContainerWidth } from "../../shell/row/row";

/** As partes da `Section` que aceitam classe em `classNames`. */
export const sectionParts = [
  "container",
  "header",
  "eyebrow",
  "title",
  "description",
  "actions",
  "content",
] as const;
export type SectionPart = (typeof sectionParts)[number];

/** Os atributos `data-*` estáveis da `Section`. */
export const sectionStates = [
  {
    part: "root",
    attr: "data-tone",
    values: ["plain", "muted", "inverse"],
    when: "O fundo (`tone`).",
  },
  {
    part: "root",
    attr: "data-align",
    values: ["start", "center"],
    when: "O alinhamento do cabeçalho (`align`).",
  },
] as const satisfies readonly StateAttribute<SectionPart | "root">[];

export interface SectionProps
  extends Omit<ComponentPropsWithRef<"section">, "title" | "className">, KitCommonProps {
  /** Rótulo curto acima do título ("Recursos", "Preços"). */
  eyebrow?: ReactNode | undefined;
  /** O título da seção. Sem ele, a seção não tem cabeçalho (só o conteúdo). */
  title?: ReactNode | undefined;
  /** Uma ou duas frases abaixo do título. */
  description?: ReactNode | undefined;
  /** Ações do cabeçalho (um "Ver todos", um par de botões). */
  actions?: ReactNode | undefined;
  /** O conteúdo da seção. */
  children?: ReactNode | undefined;
  /** O cabeçalho encostado no começo ou centrado. Padrão: `"start"`. */
  align?: "start" | "center" | undefined;
  /**
   * O fundo: `plain` (o da página), `muted` (a faixa suave que alterna com as
   * vizinhas) ou `inverse` (a faixa escura de contraste, para a chamada
   * final; o que vai dentro dela usa o tema escuro). Padrão: `"plain"`.
   */
  tone?: "plain" | "muted" | "inverse" | undefined;
  /** O respiro em cima e embaixo. Padrão: `"lg"`. */
  spacing?: "none" | "sm" | "md" | "lg" | undefined;
  /** A largura do conteúdo (a do `Container`). Padrão: `"contained"`. */
  width?: ContainerWidth | undefined;
  /** O nível do título (`h1` a `h6`). Padrão: 2. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`sectionParts`). */
  classNames?: ClassNames<SectionPart> | undefined;
}

const spacingClasses = {
  none: "",
  sm: "py-8",
  md: "py-12 @kit-md:py-16",
  lg: "py-16 @kit-md:py-24",
} as const;

const toneClasses = {
  plain: "",
  muted: "bg-muted",
  // A faixa de contraste vive no tema escuro, qualquer que seja o da página:
  // todos os papéis de cor trocam juntos (texto, fio, botões, cartões), com
  // os pares AA do tema. No tema escuro, a superfície do cartão a destaca do
  // fundo da página.
  inverse: "dark bg-card text-card-foreground",
} as const;

/**
 * Uma faixa de página: rótulo, título, descrição, ações e o conteúdo, com o
 * respiro vertical e a largura certos. É o bloco de uma página de
 * apresentação (recursos, preços, depoimentos, chamada final) e também de
 * uma página longa de app. A seção é o contêiner dos breakpoints do que vai
 * dentro (`@kit-md:`), e leva o título como nome (`aria-labelledby`).
 *
 * @example
 * <Section eyebrow="Recursos" title="Tudo o que a loja precisa" align="center">
 *   <Grid>{features}</Grid>
 * </Section>
 */
export function Section(props: SectionProps) {
  const {
    eyebrow,
    title,
    description,
    actions,
    children,
    align = "start",
    tone = "plain",
    spacing = "lg",
    width = "contained",
    headingLevel = 2,
    className,
    classNames,
    id,
    ...rest
  } = useKitDefaults("Section", props);
  const Heading = `h${headingLevel}` as const;
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const hasHeader = has(eyebrow) || has(title) || has(description) || has(actions);
  const autoId = useId();
  const titleId = has(title) ? `${id ?? autoId}-title` : undefined;
  return (
    <section
      {...rest}
      id={id}
      aria-labelledby={rest["aria-labelledby"] ?? titleId}
      data-slot="section"
      data-tone={tone}
      data-align={align}
      className={cn(
        "@container w-full min-w-0",
        toneClasses[tone],
        spacingClasses[spacing],
        className,
      )}
    >
      <Container
        width={width}
        className={cn("flex flex-col gap-10 @kit-md:gap-14", classNames?.container)}
      >
        {hasHeader && (
          <header
            data-slot="section-header"
            className={cn(
              "flex min-w-0 gap-x-8 gap-y-5",
              align === "center"
                ? "flex-col items-center text-center"
                : "flex-col @kit-md:flex-row @kit-md:items-end @kit-md:justify-between",
              classNames?.header,
            )}
          >
            <div
              className={cn(
                "flex min-w-0 max-w-2xl flex-col gap-3",
                align === "center" && "items-center",
              )}
            >
              {has(eyebrow) && (
                <span
                  data-slot="section-eyebrow"
                  // O rótulo em texto usa o papel `label`; um nó fica como veio.
                  className={cn(
                    typeof eyebrow === "string" && "text-label text-primary-outline",
                    classNames?.eyebrow,
                  )}
                >
                  {eyebrow}
                </span>
              )}
              {has(title) && (
                <Heading
                  id={titleId}
                  data-slot="section-title"
                  className={cn("text-section text-balance text-foreground", classNames?.title)}
                >
                  {title}
                </Heading>
              )}
              {has(description) && (
                <p
                  data-slot="section-description"
                  className={cn(
                    "text-lead text-pretty text-muted-foreground",
                    classNames?.description,
                  )}
                >
                  {description}
                </p>
              )}
            </div>
            {has(actions) && (
              <div
                data-slot="section-actions"
                className={cn("flex shrink-0 flex-wrap items-center gap-3", classNames?.actions)}
              >
                {actions}
              </div>
            )}
          </header>
        )}
        {has(children) && (
          <div data-slot="section-content" className={cn("min-w-0", classNames?.content)}>
            {children}
          </div>
        )}
      </Container>
    </section>
  );
}
