export interface Seller {
  id: string;
  name: string;
  store: string;
  status: "online" | "away" | "offline";
}

export const sellers: Seller[] = [
  { id: "v1", name: "Marina Duarte", store: "Loja Centro", status: "online" },
  { id: "v2", name: "Rafael Lima", store: "Loja Norte", status: "away" },
  { id: "v3", name: "Bianca Souza", store: "Loja Centro", status: "online" },
  { id: "v4", name: "Otávio Reis", store: "Loja Sul", status: "offline" },
];

export const statusOf = {
  online: { label: "Online", color: "success" },
  away: { label: "Ausente", color: "warning" },
  offline: { label: "Offline", color: "neutral" },
} as const;
