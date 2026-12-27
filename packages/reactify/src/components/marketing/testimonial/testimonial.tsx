import type { ComponentPropsWithRef, ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { Avatar } from "../../content/avatar/avatar";
import { Rating } from "../../content/rating/rating";

/** As partes do `Testimonial` que aceitam classe em `classNames`. */
export const testimonialParts = [
  "quote",
  "author",
  "avatar",
  "name",
  "role",
  "rating",
  "logo",
] as const;
export type TestimonialPart = (typeof testimonialParts)[number];

/** Os atributos `data-*` estáveis do `Testimonial`. */
export const testimonialStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["plain", "outlined", "tonal"],
    when: "O estilo em vigor (`variant`).",
  },
  { part: "root", attr: "data-size", values: ["md", "lg"], when: "O tamanho da citação (`size`)." },
] as const satisfies readonly StateAttribute<TestimonialPart | "root">[];

export interface TestimonialProps
  extends Omit<ComponentPropsWithRef<"figure">, "children" | "className" | "role">, KitCommonProps {
  /** O que a pessoa disse, sem as aspas (a peça as desenha). */
  quote: ReactNode;
  /** Quem disse. */
  name: string;
  /** O cargo e a empresa ("Gerente de compras, Mercado Bom Preço"). */
  role?: ReactNode | undefined;
  /** A foto de quem disse; sem ela, as iniciais do nome. */
  avatar?: string | undefined;
  /** A nota, de 0 a 5, em estrelas acima da citação. */
  rating?: number | undefined;
  /** A marca da empresa, na ponta da linha do autor. */
  logo?: ReactNode | undefined;
  /** O estilo: sem moldura, com fio ou com fundo suave. Padrão: `"outlined"`. */
  variant?: "plain" | "outlined" | "tonal" | undefined;
  /** O tamanho da citação: `md` (numa grade) ou `lg` (o depoimento de destaque). Padrão: `"md"`. */
  size?: "md" | "lg" | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`testimonialParts`). */
  classNames?: ClassNames<TestimonialPart> | undefined;
}

const variantClasses = {
  plain: "",
  outlined: "rounded-xl border border-border bg-card p-6",
  tonal: "rounded-xl bg-muted p-6",
} as const;

/**
 * Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e,
 * se quiser, a nota em estrelas e a marca da empresa. É uma `figure` com a
 * citação em `blockquote` e o autor na legenda.
 *
 * @example
 * <Testimonial quote="Fechamos o mês dois dias antes." name="Marina Duarte" role="Financeiro, Papelaria Modelo" />
 */
export function Testimonial(props: TestimonialProps) {
  const {
    quote,
    name,
    role,
    avatar,
    rating,
    logo,
    variant = "outlined",
    size = "md",
    className,
    classNames,
    ...rest
  } = useKitDefaults("Testimonial", props);
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  return (
    <figure
      {...rest}
      data-slot="testimonial"
      data-variant={variant}
      data-size={size}
      className={cn("m-0 flex min-w-0 flex-col gap-5", variantClasses[variant], className)}
    >
      {rating !== undefined && (
        <Rating
          readonly
          value={rating}
          size="sm"
          data-slot="testimonial-rating"
          className={classNames?.rating}
        />
      )}
      <blockquote
        data-slot="testimonial-quote"
        className={cn(
          "m-0 flex-1 text-pretty text-foreground before:content-['“'] after:content-['”']",
          size === "lg" ? "text-heading font-medium" : "text-body",
          classNames?.quote,
        )}
      >
        {quote}
      </blockquote>
      <figcaption
        data-slot="testimonial-author"
        className={cn("flex min-w-0 items-center gap-3", classNames?.author)}
      >
        <Avatar name={name} src={avatar} size="md" className={cn("shrink-0", classNames?.avatar)} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            data-slot="testimonial-name"
            className={cn("text-ui font-semibold text-foreground", classNames?.name)}
          >
            {name}
          </span>
          {has(role) && (
            <span
              data-slot="testimonial-role"
              className={cn("text-meta text-muted-foreground", classNames?.role)}
            >
              {role}
            </span>
          )}
        </span>
        {has(logo) && (
          <span
            data-slot="testimonial-logo"
            className={cn(
              "flex shrink-0 items-center text-muted-foreground [&>img]:block [&>img]:max-h-6 [&>svg]:max-h-6",
              classNames?.logo,
            )}
          >
            {logo}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
