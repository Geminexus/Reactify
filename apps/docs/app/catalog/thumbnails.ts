import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { ComponentDoc } from "../doc/define";
import type { CatalogThumbnail, CatalogThumbnailEntry } from "./catalog";

/** O que a miniatura lê do doc: a página e os membros. */
export type ThumbnailDoc = Pick<ComponentDoc, "name" | "slug" | "thumbnailScale" | "members"> &
  Partial<Pick<ComponentDoc, "thumbnail">>;

// Os ids e os atributos que apontam para eles. A miniatura é inerte e fica
// fora do leitor de tela: nenhum serve, e a da página reusada num membro
// repetiria os ids na página.
const idAttributes =
  /\s(?:id|for|aria-(?:labelledby|describedby|controls|owns|activedescendant|details|errormessage|flowto))="[^"]*"/g;

/**
 * As miniaturas de "Todos os componentes", por nome da peça, em HTML: a da
 * página para o `name` e, para cada membro, a própria ou, sem ela, uma
 * referência à da página (`{ ref }`, resolvida por `resolveThumbnail`).
 * Página sem `thumbnail` lança, dizendo qual. Desenha no
 * build, na pré-renderização: o catálogo recebe só o HTML, e o doc (com os
 * fontes `?raw` dos exemplos) não vai ao navegador. `wrap` monta em volta de
 * cada uma o que a peça lê do app (o `KitProvider` do idioma).
 */
export function catalogThumbnails(
  docs: readonly ThumbnailDoc[],
  wrap: (node: ReactNode) => ReactNode = (node) => node,
): Record<string, CatalogThumbnailEntry> {
  const result: Record<string, CatalogThumbnailEntry> = {};
  const render = (name: string, node: ReactNode, scale = 1): CatalogThumbnail => {
    // Sem id no HTML (`idAttributes`): a mesma miniatura pode aparecer em
    // dois cartões, e o id de uma peça não colide com o da página.
    // Sem `<script>`: peça que se ajusta antes de hidratar (o Slider do Base UI
    // posiciona o polegar assim) mudaria o DOM no carregamento, e a hidratação
    // acusaria diferença; numa navegação no cliente o script nem roda.
    const html = renderToStaticMarkup(wrap(node))
      .replace(idAttributes, "")
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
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
    // O `entryFromDoc` já confere o campo no arquivo; aqui vale o valor
    // (`thumbnail: undefined` passaria por lá).
    if (doc.thumbnail === undefined || doc.thumbnail === null) {
      throw new Error(
        `Todos os componentes: a página componentes/${doc.slug} ("${doc.name}") não tem \`thumbnail\`. Dê a ela a peça viva, com dados plausíveis, que o cartão mostra reduzida (\`thumbnailScale\`).`,
      );
    }
    result[doc.name] = render(doc.name, doc.thumbnail, doc.thumbnailScale);
    for (const member of doc.members ?? []) {
      result[member.name] =
        member.thumbnail === undefined
          ? { ref: doc.name }
          : render(member.name, member.thumbnail, member.thumbnailScale);
    }
  }
  return result;
}
