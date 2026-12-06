// As seções do catálogo, cada uma com o caminho, o nome e as seções de dentro.
export interface Section {
  path: string;
  name: string;
  subsections: string[];
  productCount?: number;
}

export const sections: Record<string, Section> = {
  "/catalogo": {
    path: "/catalogo",
    name: "Catálogo",
    subsections: ["/catalogo/casa", "/catalogo/escritorio"],
  },
  "/catalogo/casa": {
    path: "/catalogo/casa",
    name: "Casa e cozinha",
    subsections: ["/catalogo/casa/utensilios", "/catalogo/casa/mesa-posta"],
  },
  "/catalogo/casa/utensilios": {
    path: "/catalogo/casa/utensilios",
    name: "Utensílios",
    subsections: [],
    productCount: 148,
  },
  "/catalogo/casa/mesa-posta": {
    path: "/catalogo/casa/mesa-posta",
    name: "Mesa posta",
    subsections: [],
    productCount: 63,
  },
  "/catalogo/escritorio": {
    path: "/catalogo/escritorio",
    name: "Escritório",
    subsections: ["/catalogo/escritorio/papelaria"],
  },
  "/catalogo/escritorio/papelaria": {
    path: "/catalogo/escritorio/papelaria",
    name: "Papelaria",
    subsections: [],
    productCount: 312,
  },
};

/** Os níveis da raiz até a seção aberta: cada prefixo do caminho é uma seção. */
export function trailTo(path: string) {
  const segments = path.split("/").filter(Boolean);
  return segments.map((_, index) => sections[`/${segments.slice(0, index + 1).join("/")}`]);
}
