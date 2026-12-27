import type { TreeViewItem } from "@geminexus/reactify";

/** As categorias da loja, com a contagem de produtos no fim da linha. */
export const categories: TreeViewItem[] = [
  {
    id: "bebidas",
    label: "Bebidas",
    meta: "48",
    children: [
      {
        id: "cafes",
        label: "Cafés",
        meta: "21",
        children: [
          { id: "cafes-graos", label: "Em grãos", meta: "9" },
          { id: "cafes-moido", label: "Torrado e moído", meta: "8" },
          { id: "cafes-capsulas", label: "Cápsulas", meta: "4" },
        ],
      },
      { id: "chas", label: "Chás e infusões", meta: "15" },
      { id: "sucos", label: "Sucos e néctares", meta: "12" },
    ],
  },
  {
    id: "mercearia",
    label: "Mercearia",
    meta: "63",
    children: [
      { id: "graos", label: "Arroz, feijão e grãos", meta: "27" },
      { id: "massas", label: "Massas e molhos", meta: "22" },
      { id: "acucares", label: "Açúcares e adoçantes", meta: "14" },
    ],
  },
  {
    id: "limpeza",
    label: "Limpeza",
    meta: "31",
    children: [
      { id: "roupas", label: "Cuidado com as roupas", meta: "13" },
      { id: "casa", label: "Casa e superfícies", meta: "18" },
    ],
  },
  { id: "sazonais", label: "Sazonais", meta: "0", disabled: "Categoria sem produtos." },
];
