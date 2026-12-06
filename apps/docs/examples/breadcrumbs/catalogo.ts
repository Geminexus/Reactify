// As seções do catálogo, cada uma com o caminho, o nome e as seções de dentro.
export interface Secao {
  caminho: string;
  nome: string;
  filhas: string[];
  produtos?: number;
}

export const secoes: Record<string, Secao> = {
  "/catalogo": {
    caminho: "/catalogo",
    nome: "Catálogo",
    filhas: ["/catalogo/casa", "/catalogo/escritorio"],
  },
  "/catalogo/casa": {
    caminho: "/catalogo/casa",
    nome: "Casa e cozinha",
    filhas: ["/catalogo/casa/utensilios", "/catalogo/casa/mesa-posta"],
  },
  "/catalogo/casa/utensilios": {
    caminho: "/catalogo/casa/utensilios",
    nome: "Utensílios",
    filhas: [],
    produtos: 148,
  },
  "/catalogo/casa/mesa-posta": {
    caminho: "/catalogo/casa/mesa-posta",
    nome: "Mesa posta",
    filhas: [],
    produtos: 63,
  },
  "/catalogo/escritorio": {
    caminho: "/catalogo/escritorio",
    nome: "Escritório",
    filhas: ["/catalogo/escritorio/papelaria"],
  },
  "/catalogo/escritorio/papelaria": {
    caminho: "/catalogo/escritorio/papelaria",
    nome: "Papelaria",
    filhas: [],
    produtos: 312,
  },
};

/** Os níveis da raiz até a seção aberta: cada prefixo do caminho é uma seção. */
export function trilhaAte(caminho: string) {
  const partes = caminho.split("/").filter(Boolean);
  return partes.map((_, indice) => secoes[`/${partes.slice(0, indice + 1).join("/")}`]);
}
