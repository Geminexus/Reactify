import type { ComponentProps } from "react";

import { cn } from "../../../lib/utils";
import { highlightMatch } from "../../../lib/highlight-match";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";

/** As partes do Highlight que aceitam classe em `classNames`. */
export const highlightParts = ["mark"] as const;
export type HighlightPart = (typeof highlightParts)[number];

export interface HighlightProps extends Omit<ComponentProps<"span">, "children"> {
  /** O texto a mostrar. */
  text: string;
  /** O termo a destacar, sem diferenciar caixa nem acento. Vazio: o texto sem marca. */
  query: string;
  /** Classes por parte (`highlightParts`): `mark`, cada trecho destacado. */
  classNames?: ClassNames<HighlightPart>;
}

/**
 * O texto com o termo da busca em destaque (`<mark>`), sem diferenciar caixa
 * nem acento. O texto inteiro segue no DOM, na ordem, para o leitor de tela.
 * Para outro desenho, use `highlightMatch` de `helpers`. `className` e
 * `classNames` aceitam padrão pelo `KitDefaults` (chave `Highlight`).
 *
 * @example
 * <Highlight text={produto.nome} query={busca} />
 */
export function Highlight(allProps: HighlightProps) {
  const { text, query, className, classNames, ...rest } = useKitDefaults("Highlight", allProps);
  return (
    <span {...rest} data-slot="highlight" className={className}>
      {highlightMatch(text, query).map((part, index) =>
        part.match ? (
          <mark
            key={index}
            data-slot="highlight-mark"
            className={cn(
              "rounded-xs bg-text-highlight px-0 text-text-highlight-foreground",
              classNames?.mark,
            )}
          >
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}
