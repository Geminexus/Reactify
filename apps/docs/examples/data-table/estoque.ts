export type StockStatus = "ok" | "low" | "out" | "incoming";

export interface StockItem {
  id: string;
  sku: string;
  product: string;
  category: string;
  onHand: number;
  minimum: number;
  status: StockStatus;
  /** Saldo por depósito, para a linha expandida. */
  warehouses: { name: string; quantity: number }[];
}

const products = [
  ["CAF-006", "Cafeteira italiana 6 xícaras", "Cozinha", 148, 40],
  ["LUM-112", "Luminária de mesa articulada", "Iluminação", 6, 20],
  ["VAS-030", "Vaso de cerâmica 30 cm", "Jardim", 73, 30],
  ["CAD-A5P", "Caderno pautado A5", "Escritório", 0, 50],
  ["GAR-500", "Garrafa térmica 500 ml", "Cozinha", 12, 25],
  ["REG-020", "Regador de metal 2 L", "Jardim", 240, 60],
  ["ORG-004", "Organizador de mesa com 4 nichos", "Escritório", 9, 15],
  ["PAN-005", "Jogo de panelas 5 peças", "Cozinha", 31, 10],
  ["FIT-LED", "Fita de LED 5 m", "Iluminação", 55, 20],
  ["CAN-350", "Caneca de cerâmica 350 ml", "Cozinha", 214, 80],
  ["TES-POD", "Tesoura de poda", "Jardim", 0, 15],
  ["GRA-026", "Grampeador de mesa 26/6", "Escritório", 64, 20],
] as const;

// A situação sai dos números: zerado é esgotado, abaixo do mínimo é alerta;
// a garrafa tem reposição a caminho.
export const stock: StockItem[] = products.map(
  ([sku, product, category, onHand, minimum], index) => {
    const north = Math.round(onHand * 0.6);
    return {
      id: `sku_${index + 1}`,
      sku,
      product,
      category,
      onHand,
      minimum,
      status:
        onHand === 0 ? "out" : sku === "GAR-500" ? "incoming" : onHand < minimum ? "low" : "ok",
      warehouses: [
        { name: "Depósito Norte", quantity: north },
        { name: "Depósito Sul", quantity: onHand - north },
      ],
    };
  },
);
