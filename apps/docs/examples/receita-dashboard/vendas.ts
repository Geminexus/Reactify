export type Period = "7d" | "30d" | "90d";

export const periods: { value: Period; label: string; comparison: string }[] = [
  { value: "7d", label: "7 dias", comparison: "vs. 7 dias anteriores" },
  { value: "30d", label: "30 dias", comparison: "vs. 30 dias anteriores" },
  { value: "90d", label: "90 dias", comparison: "vs. trimestre anterior" },
];

export interface Sales {
  revenue: { value: number; delta: number };
  orders: { value: number; delta: number };
  averageTicket: { value: number; delta: number };
  cancelRate: { value: number; delta: number };
  /** A fatia de cada canal no faturamento, de 0 a 1. */
  channels: { name: string; share: number }[];
  topProducts: { sku: string; name: string; units: number; revenue: number }[];
}

export const salesByPeriod: Record<Period, Sales> = {
  "7d": {
    revenue: { value: 48210.4, delta: 0.06 },
    orders: { value: 312, delta: 0.04 },
    averageTicket: { value: 154.52, delta: 0.02 },
    cancelRate: { value: 0.021, delta: -0.12 },
    channels: [
      { name: "Site", share: 0.58 },
      { name: "Aplicativo", share: 0.29 },
      { name: "Loja física", share: 0.13 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 214, revenue: 13888.6 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 96, revenue: 6854.4 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 188, revenue: 5170 },
      { sku: "XIC-090", name: "Xícara de porcelana 90 ml", units: 142, revenue: 2683.8 },
      { sku: "FIL-103", name: "Filtro de papel 103 com 30", units: 305, revenue: 2074 },
    ],
  },
  "30d": {
    // #region numeros-30d
    revenue: { value: 182430, delta: 0.12 },
    orders: { value: 1248, delta: 0.08 },
    averageTicket: { value: 146.18, delta: 0.03 },
    cancelRate: { value: 0.034, delta: 0.09 },
    // #endregion
    channels: [
      { name: "Site", share: 0.55 },
      { name: "Aplicativo", share: 0.31 },
      { name: "Loja física", share: 0.14 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 862, revenue: 55943.8 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 371, revenue: 26489.4 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 702, revenue: 19305 },
      { sku: "BIS-AMA", name: "Biscoito amanteigado 400 g", units: 1130, revenue: 14577 },
      { sku: "XIC-090", name: "Xícara de porcelana 90 ml", units: 498, revenue: 9412.2 },
    ],
  },
  "90d": {
    revenue: { value: 521760, delta: -0.04 },
    orders: { value: 3687, delta: -0.02 },
    averageTicket: { value: 141.51, delta: -0.02 },
    cancelRate: { value: 0.029, delta: -0.05 },
    channels: [
      { name: "Site", share: 0.52 },
      { name: "Aplicativo", share: 0.32 },
      { name: "Loja física", share: 0.16 },
    ],
    topProducts: [
      { sku: "CAF-1KG", name: "Café torrado em grãos 1 kg", units: 2490, revenue: 161601 },
      { sku: "LEI-1L", name: "Leite integral 1 L, caixa com 12", units: 1104, revenue: 78825.6 },
      { sku: "ACU-5KG", name: "Açúcar cristal 5 kg", units: 2066, revenue: 56815 },
      { sku: "BIS-AMA", name: "Biscoito amanteigado 400 g", units: 3215, revenue: 41473.5 },
      { sku: "FIL-103", name: "Filtro de papel 103 com 30", units: 4410, revenue: 29988 },
    ],
  },
};
