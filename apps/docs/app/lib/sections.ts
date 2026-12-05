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
  "provedores",
] as const;
export type ComponentGroupId = (typeof componentGroupIds)[number];
