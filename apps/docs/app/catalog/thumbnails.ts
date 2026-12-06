import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { ComponentDoc } from "../doc/define";
import { primitiveAnchor } from "../doc/primitive-family";

/** A miniatura de uma peça, já em HTML, e a escala com que o quadro a reduz. */
export interface CatalogThumbnail {
  html: string;
  scale: number;
}

/** O que a miniatura lê do doc: a página e os membros. */
export type ThumbnailDoc = Pick<ComponentDoc, "name" | "thumbnail" | "thumbnailScale" | "members">;

/**
 * As miniaturas de "Todos os componentes", por nome da peça, em HTML: a da
 * página para o `name` e, para cada membro, a própria ou, sem ela, a da
 * página. Página sem `thumbnail` fica de fora (o cartão mostra o nome).
 * Desenha no build, na pré-renderização: o catálogo recebe só o HTML, e o
 * doc (com os fontes `?raw` dos exemplos) não vai ao navegador. `wrap` monta
 * em volta de cada uma o que a peça lê do app (o `KitProvider` do idioma).
 */
export function catalogThumbnails(
  docs: readonly ThumbnailDoc[],
  wrap: (node: ReactNode) => ReactNode = (node) => node,
): Record<string, CatalogThumbnail> {
  const result: Record<string, CatalogThumbnail> = {};
  const render = (name: string, node: ReactNode, scale = 1): CatalogThumbnail => {
    // Um prefixo por peça: os ids de `useId` não se repetem na página.
    const html = renderToStaticMarkup(wrap(node), {
      identifierPrefix: `thumb-${primitiveAnchor(name)}-`,
    });
    // O cartão já é um link: um `<a>` dentro dele o navegador fecha antes da
    // hora, e o cartão sai quebrado.
    if (/<a[\s>]/.test(html)) {
      throw new Error(
        `Todos os componentes: a miniatura de "${name}" tem um link (<a>). Tire o \`href\` da peça na miniatura; o cartão já leva à página.`,
      );
    }
    // Um segundo `<h1>` na página confunde a busca e o resumo do site.
    if (/<h1[\s>]/.test(html)) {
      throw new Error(
        `Todos os componentes: a miniatura de "${name}" tem um <h1>; a página já tem o dela. Desenhe o título como texto (na Page, por \`slots.title\`).`,
      );
    }
    return { html, scale };
  };
  for (const doc of docs) {
    const page =
      doc.thumbnail === undefined ? undefined : render(doc.name, doc.thumbnail, doc.thumbnailScale);
    if (page) result[doc.name] = page;
    for (const member of doc.members ?? []) {
      const own =
        member.thumbnail === undefined
          ? page
          : render(member.name, member.thumbnail, member.thumbnailScale);
      if (own) result[member.name] = own;
    }
  }
  return result;
}
