export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Unidades vendidas no mês: a ordem "mais vendidos". */
  sold: number;
}

export const catalog: Product[] = [
  { id: "p01", name: "Café torrado em grãos 250 g", category: "Cafés", price: 38.9, sold: 412 },
  { id: "p02", name: "Café moído extraforte 500 g", category: "Cafés", price: 29.5, sold: 655 },
  { id: "p03", name: "Caneca de cerâmica 350 ml", category: "Utensílios", price: 54, sold: 98 },
  { id: "p04", name: "Filtro de papel nº 102", category: "Acessórios", price: 12.5, sold: 870 },
  { id: "p05", name: "Prensa francesa 600 ml", category: "Utensílios", price: 149, sold: 41 },
  { id: "p06", name: "Moedor manual de café", category: "Utensílios", price: 219, sold: 27 },
  {
    id: "p07",
    name: "Garrafa térmica de inox 1 l",
    category: "Utensílios",
    price: 129.9,
    sold: 133,
  },
  { id: "p08", name: "Chá-mate tostado 250 g", category: "Chás", price: 14.9, sold: 302 },
  { id: "p09", name: "Açúcar demerara 1 kg", category: "Mercearia", price: 9.8, sold: 520 },
  { id: "p10", name: "Biscoito amanteigado 200 g", category: "Mercearia", price: 11.9, sold: 377 },
  { id: "p11", name: "Coador de pano com cabo", category: "Acessórios", price: 18, sold: 64 },
  { id: "p12", name: "Chaleira de bico fino 1 l", category: "Utensílios", price: 189, sold: 19 },
];
