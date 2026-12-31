import type { ComponentPropsWithRef, ReactNode } from "react";

import type { HeadingLevel } from "../../../foundations/vocabulary";
import type { StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { TextColor } from "../text/text";
import { textAlignClass, textColorClass } from "../text/text-classes";

/** O papel de título do kit que o `Heading` desenha. */
export type HeadingSize = "title" | "heading" | "display" | "section" | "hero";

/** O `Heading` é uma peça só de raiz: não há parte para `classNames`. */
export const headingParts = [] as const;

/** Os estados (`data-*`) que o `Heading` põe na raiz. */
export const headingStates = [
  {
    part: "root",
    attr: "data-size",
    values: ["title", "heading", "display", "section", "hero"],
    when: "O tamanho em vigor (`size`, ou o do nível).",
  },
  {
    part: "root",
    attr: "data-level",
    values: ["1", "2", "3", "4", "5", "6"],
    when: "O nível do título (`level`).",
  },
] as const satisfies readonly StateAttribute<"root">[];

export interface HeadingProps
  extends Omit<ComponentPropsWithRef<"h2">, "className" | "color">, KitCommonProps {
  /** O título. */
  children?: ReactNode | undefined;
  /**
   * O nível na estrutura da página, de 1 a 6: decide a tag (`h1` a `h6`) e é
   * o que o leitor de tela usa para navegar. Padrão: `2`.
   */
  level?: HeadingLevel | undefined;
  /**
   * O tamanho, separado do nível: `title`, `heading`, `display`, e os de
   * página de apresentação `section` e `hero`. Padrão: pelo nível (`1` é
   * `display`, `2` é `heading`, os demais são `title`).
   */
  size?: HeadingSize | undefined;
  /** A cor. Padrão: `"default"`, a tinta da página. */
  color?: TextColor | undefined;
  /** O alinhamento. `start` e `end` seguem a direção do texto. */
  align?: "start" | "center" | "end" | undefined;
  /**
   * Como as linhas quebram. `balance` (padrão) iguala as linhas do título;
   * `pretty` só evita a palavra sozinha no fim.
   */
  wrap?: "balance" | "pretty" | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
}

const sizeClass: Record<HeadingSize, string> = {
  title: "text-title",
  heading: "text-heading",
  display: "text-display",
  section: "text-section",
  hero: "text-hero",
};

const sizeOfLevel = (level: HeadingLevel): HeadingSize =>
  level === 1 ? "display" : level === 2 ? "heading" : "title";

/**
 * Um título no papel tipográfico do kit. O `level` é a estrutura (a tag e o
 * que o leitor de tela lê); o `size` é o desenho. Os dois são separados de
 * propósito: o `h2` de um cartão pode ter o tamanho de um `title`, sem pular
 * nível na página.
 *
 * @example
 * <Heading level={2}>Pedidos da semana</Heading>
 */
export function Heading(allProps: HeadingProps) {
  const {
    level = 2,
    size,
    color = "default",
    align,
    wrap = "balance",
    className,
    children,
    ...rest
  } = useKitDefaults("Heading", allProps);
  const Tag = `h${level}` as const;
  const shown = size ?? sizeOfLevel(level);
  return (
    <Tag
      {...rest}
      data-slot="heading"
      data-size={shown}
      data-level={level}
      className={cn(
        // Sem margem própria: o espaço em volta do título é de quem o compõe.
        "m-0 min-w-0",
        sizeClass[shown],
        textColorClass[color],
        align && textAlignClass[align],
        wrap === "balance" ? "text-balance" : "text-pretty",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
