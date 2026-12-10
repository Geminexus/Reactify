// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
