// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  src: string;
  alt: string;
}

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    src: picture(
      "#DCE7F3",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C5D4E4"/>',
    ),
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    src: picture(
      "#EFE3D3",
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#3D6FA8"/><ellipse cx="480" cy="456" rx="140" ry="16" fill="#D9CBB6"/>',
    ),
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    src: picture(
      "#E8DFD3",
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/><path d="M340 200c40-40 240-40 280 0" fill="none" stroke="#3F6842" stroke-width="16"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    src: picture(
      "#DDEBDD",
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/><ellipse cx="480" cy="456" rx="170" ry="16" fill="#C3D6C3"/>',
    ),
  },
];

/** Os destaques da vitrine: a foto, o título e a chamada de cada um. */
export const highlights = [
  {
    id: "outono",
    title: "Coleção de outono",
    text: "32 produtos novos em lona e couro.",
    src: picture(
      "#F3E3D0",
      '<circle cx="760" cy="150" r="90" fill="#F1C7A8"/><path d="M0 420l220-170 190 130 160-100 390 230v30H0z" fill="#B0603F"/><path d="M0 480l300-120 260 90 400-50v140H0z" fill="#8F4B30"/>',
    ),
  },
  {
    id: "frete",
    title: "Frete grátis acima de R$ 199",
    text: "Vale para todo o Sul e o Sudeste até domingo.",
    src: picture(
      "#DCE7F3",
      '<rect x="250" y="220" width="300" height="170" rx="14" fill="#3D6FA8"/><path d="M550 270h110l70 70v50H550z" fill="#2F5887"/><circle cx="350" cy="400" r="40" fill="#1F2A37"/><circle cx="650" cy="400" r="40" fill="#1F2A37"/><path d="M60 250h130M100 300h110M40 350h140" stroke="#9FB8D3" stroke-width="14" stroke-linecap="round"/>',
    ),
  },
  {
    id: "oficina",
    title: "Oficina de reparos",
    text: "Zíper, alça e costura consertados em até 5 dias.",
    src: picture(
      "#DDEBDD",
      '<path d="M300 400L560 140" stroke="#3F6842" stroke-width="34" stroke-linecap="round"/><circle cx="590" cy="110" r="60" fill="none" stroke="#3F6842" stroke-width="30"/><path d="M620 400L380 160" stroke="#4F7F52" stroke-width="26" stroke-linecap="round"/><rect x="330" y="110" width="80" height="60" rx="10" fill="#4F7F52" transform="rotate(-45 370 140)"/>',
    ),
  },
];

/** Os mais vendidos da semana, com o preço em reais. */
export const bestSellers = [
  { id: "caneca", name: "Caneca de cerâmica 350 ml", category: "Cozinha", price: 49.9, stock: 84 },
  { id: "mochila", name: "Mochila de lona", category: "Bolsas", price: 289, stock: 12 },
  { id: "luminaria", name: "Luminária de mesa articulada", category: "Casa", price: 159, stock: 0 },
  { id: "vaso", name: "Vaso de barro", category: "Jardim", price: 79.9, stock: 31 },
  { id: "caderno", name: "Caderno pontilhado A5", category: "Papelaria", price: 42, stock: 140 },
  { id: "garrafa", name: "Garrafa térmica 500 ml", category: "Cozinha", price: 119, stock: 9 },
  { id: "manta", name: "Manta de algodão", category: "Casa", price: 199, stock: 22 },
];

export type BestSeller = (typeof bestSellers)[number];
