// As seções e as categorias do menu, sem dependência: o `nav.ts` (no
// navegador) e o `content-source.ts` (no Node, na config) leem daqui.

/** As seções da navegação, na ordem do menu. */
export const sectionIds = [
  "comecar",
  "conceitos",
  "recursos",
  "estilos",
  "componentes",
  "primitivos",
] as const;
export type SectionId = (typeof sectionIds)[number];

/** As categorias dos componentes (V13), na ordem do menu. */
export const componentGroupIds = [
  "casca",
  "contencao",
  "navegacao",
  "formulario",
  "dados",
  "selecao",
  "feedback",
  "imagens",
  "apresentacao",
  "provedores",
] as const;
export type ComponentGroupId = (typeof componentGroupIds)[number];

/**
 * Os grupos das seções fora de Componentes, na ordem do menu: o frontmatter
 * `group` só vale na seção que o lista. As páginas sem grupo vêm antes deles.
 */
export const sectionGroupIds = { comecar: ["receitas"] } as const satisfies Partial<
  Record<SectionId, readonly string[]>
>;
export type SectionGroupId = (typeof sectionGroupIds)[keyof typeof sectionGroupIds][number];

/** Os grupos de uma seção comum; vazio na que não tem. */
export function groupsOfSection(section: SectionId): readonly SectionGroupId[] {
  return (sectionGroupIds as Partial<Record<SectionId, readonly SectionGroupId[]>>)[section] ?? [];
}
