import type { BreadcrumbConfig } from "@geminexus/reactify";

// O caminho de um produto no catálogo, da raiz ao produto aberto.
export const trilhaDoProduto: BreadcrumbConfig[] = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Casa e cozinha", href: "/catalogo/casa" },
  { label: "Utensílios", href: "/catalogo/casa/utensilios" },
  { label: "Panelas", href: "/catalogo/casa/utensilios/panelas" },
  { label: "Antiaderentes", href: "/catalogo/casa/utensilios/panelas/antiaderentes" },
  { label: "Jogo de panelas 5 peças grafite" },
];
