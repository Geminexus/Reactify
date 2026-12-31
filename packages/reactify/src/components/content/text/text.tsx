import type { ComponentPropsWithRef, ReactNode } from "react";

import type { StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { textAlignClass, textColorClass } from "./text-classes";

/** O papel de texto do kit que o `Text` desenha: tamanho, entrelinha e peso pelos tokens. */
export type TextSize = "caption" | "meta" | "body" | "ui" | "lead" | "label";

/** A cor do texto: a tinta da página, a apagada, um tom de estado, ou a de quem está em volta. */
export type TextColor =
  "default" | "muted" | "primary" | "success" | "warning" | "danger" | "info" | "inherit";

/** O `Text` é uma peça só de raiz: não há parte para `classNames`. */
export const textParts = [] as const;

/** Os estados (`data-*`) que o `Text` põe na raiz. */
export const textStates = [
  {
    part: "root",
    attr: "data-size",
    values: ["caption", "meta", "body", "ui", "lead", "label"],
    when: "O papel do texto (`size`).",
  },
  {
    part: "root",
    attr: "data-color",
    values: ["default", "muted", "primary", "success", "warning", "danger", "info", "inherit"],
    when: "A cor (`color`).",
  },
] as const satisfies readonly StateAttribute<"root">[];

/** A tag que o `Text` desenha. */
export type TextElement = "p" | "span" | "div" | "strong" | "em" | "small";

export interface TextProps
  extends Omit<ComponentPropsWithRef<"p">, "className" | "color">, KitCommonProps {
  /** O texto. */
  children?: ReactNode | undefined;
  /**
   * A tag. Padrão: `"p"`, o parágrafo. Dentro de uma frase use `"span"`,
   * `"strong"` ou `"em"`.
   */
  as?: TextElement | undefined;
  /**
   * O papel do texto. `body` (padrão): o texto corrido. `lead`: a abertura
   * de uma seção, um degrau acima. `ui`: rótulo de controle. `meta`: o
   * detalhe de apoio. `caption`: a legenda miúda. `label`: o rótulo em caixa
   * alta de um grupo.
   */
  size?: TextSize | undefined;
  /** A cor. Padrão: `"default"`, a tinta da página. Todas passam AA nos dois temas. */
  color?: TextColor | undefined;
  /** O peso, quando difere do peso do papel. */
  weight?: "regular" | "medium" | "semibold" | undefined;
  /** O alinhamento. `start` e `end` seguem a direção do texto. */
  align?: "start" | "center" | "end" | undefined;
  /**
   * Como as linhas quebram. `pretty` (padrão no parágrafo) evita a palavra
   * sozinha na última linha; `balance` iguala as linhas de um texto curto.
   */
  wrap?: "pretty" | "balance" | undefined;
  /** Algarismos de mesma largura, para número em coluna ou que muda no lugar. */
  numeric?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
}

const sizeClass: Record<TextSize, string> = {
  caption: "text-caption",
  meta: "text-meta",
  body: "text-body",
  ui: "text-ui",
  lead: "text-lead",
  label: "text-label",
};

const weightClass = {
  regular: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
} as const;

/**
 * Um texto no papel tipográfico do kit: tamanho, entrelinha e peso saem dos
 * tokens, e a cor passa AA nos dois temas. Para o título, use o `Heading`;
 * para o texto que pode não caber, o `TruncatedText`; para o link, o `Link`.
 *
 * @example
 * <Text color="muted">Pedido criado há 2 dias.</Text>
 */
export function Text(allProps: TextProps) {
  const {
    as: Tag = "p",
    size = "body",
    color = "default",
    weight,
    align,
    wrap,
    numeric = false,
    className,
    children,
    ...rest
  } = useKitDefaults("Text", allProps);
  // O parágrafo evita a palavra sozinha no fim; o trecho em linha não decide a quebra.
  const wrapping = wrap ?? (Tag === "p" ? "pretty" : undefined);
  return (
    <Tag
      {...rest}
      data-slot="text"
      data-size={size}
      data-color={color}
      className={cn(
        // Sem margem própria: o espaço entre textos é de quem os empilha.
        "m-0 min-w-0",
        sizeClass[size],
        textColorClass[color],
        weight && weightClass[weight],
        align && textAlignClass[align],
        wrapping === "pretty" && "text-pretty",
        wrapping === "balance" && "text-balance",
        numeric && "tabular-nums",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
