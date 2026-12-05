// Os endereços de um tipo do dicionário, num lugar só (sem dependência: o
// Node os lê no `react-router.config.ts` e no `content-source.ts`).

/** O slug da página de um tipo, sem idioma nem base: `api/tipos/KitVariant`. */
export function typeSlug(id: string): string {
  return `api/tipos/${id}`;
}

/** O JSON público de um tipo, relativo à base do site: `api/types/KitVariant.json`. */
export function typeJsonPath(id: string): string {
  return `api/types/${id}.json`;
}

/**
 * O molde do JSON de tipo, para os textos que explicam onde ele fica: pela
 * chave (a de `types` no JSON), não pelo nome escrito no tipo.
 */
export const typeJsonPattern = typeJsonPath("<chave>");
