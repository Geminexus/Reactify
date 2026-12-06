import type { KitDefaults, PageProps } from "@geminexus/reactify";
import type { ReactNode } from "react";

type TitleSlot = NonNullable<NonNullable<PageProps["slots"]>["title"]>;

/**
 * O título da `Page` em texto, não em `h1`, para o Uso, a Anatomia e a
 * miniatura: a página do site já tem o `h1` dela. `className` soma às classes
 * do título (a da Anatomia, que marca a parte).
 *
 * @example
 * <Page title="Pedidos" slots={{ title: pageTitleAsText() }} />
 */
export function pageTitleAsText(className = ""): TitleSlot {
  return ({ title }: { title: ReactNode }) => (
    // As mesmas classes do `h1` da `Page` (page-header.tsx), para o título em
    // texto quebrar linha igual; o `m-0` tira a margem padrão do `p`.
    <p
      className={`m-0 text-heading text-balance [overflow-wrap:anywhere] text-foreground ${className}`}
    >
      {title}
    </p>
  );
}

/**
 * Os padrões que dão o título em texto a toda `Page` de dentro: para o Uso que
 * desenha uma tela do exemplo (`<Tela />`) sem mudar o código copiado.
 *
 * @example
 * <KitDefaults value={pageTitleAsTextDefaults}><Tela caminho="/pedidos" /></KitDefaults>
 */
export const pageTitleAsTextDefaults: KitDefaults = {
  Page: { slots: { title: pageTitleAsText() } },
};
