// No app, `foto` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const ilustracao = (fundo: string, peca: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="${fundo}"/><ellipse cx="160" cy="200" rx="92" ry="10" fill="#0000001a"/>${peca}</svg>`,
  )}`;

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  foto: string;
}

export const produtos: Produto[] = [
  {
    id: "caneca",
    nome: "Caneca de cerâmica 350 ml",
    categoria: "cozinha",
    preco: 39.9,
    foto: ilustracao(
      "#EDE6DC",
      '<path d="M190 96h16a28 28 0 0 1 0 56h-16" fill="none" stroke="#B0603F" stroke-width="12"/><path d="M110 76h84v100a18 18 0 0 1-18 18h-48a18 18 0 0 1-18-18z" fill="#C7775A"/>',
    ),
  },
  {
    id: "luminaria",
    nome: "Luminária de mesa articulada com cúpula de metal",
    categoria: "iluminacao",
    preco: 189,
    foto: ilustracao(
      "#E2E6EC",
      '<rect x="96" y="180" width="80" height="14" rx="7" fill="#3E4650"/><path d="M136 180 168 104 230 84" fill="none" stroke="#56606C" stroke-width="9" stroke-linecap="round"/><path d="M214 70h34l22 56h-78z" fill="#D2A64B"/>',
    ),
  },
  {
    id: "mochila",
    nome: "Mochila de lona",
    categoria: "acessorios",
    preco: 289,
    foto: ilustracao(
      "#DDE5DA",
      '<rect x="112" y="66" width="96" height="128" rx="24" fill="#5E7A55"/><rect x="128" y="124" width="64" height="44" rx="10" fill="#4C6645"/><path d="M136 66a24 24 0 0 1 48 0" fill="none" stroke="#4C6645" stroke-width="8"/>',
    ),
  },
  {
    id: "vaso",
    nome: "Vaso de barro",
    categoria: "decoracao",
    preco: 79.9,
    foto: ilustracao(
      "#F0E3D6",
      '<path d="M130 92h60l-8 100h-44z" fill="#B5643C"/><rect x="124" y="84" width="72" height="16" rx="4" fill="#9C5332"/><path d="M160 84c-6-26 10-44 30-52M160 84c4-22-14-36-30-40" fill="none" stroke="#5E7A55" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "garrafa",
    nome: "Garrafa térmica 1 litro",
    categoria: "cozinha",
    preco: 119,
    foto: ilustracao(
      "#DCE6EE",
      '<rect x="134" y="62" width="52" height="132" rx="20" fill="#3F6F8F"/><rect x="142" y="46" width="36" height="20" rx="6" fill="#2D536B"/>',
    ),
  },
  {
    id: "almofada",
    nome: "Almofada de linho 45 × 45 cm",
    categoria: "decoracao",
    preco: 69.9,
    foto: ilustracao(
      "#EEE8DF",
      '<rect x="96" y="80" width="128" height="104" rx="22" fill="#C9B79C"/><path d="M110 132h100" stroke="#B3A084" stroke-width="4" stroke-dasharray="8 8"/>',
    ),
  },
  {
    id: "relogio",
    nome: "Relógio de parede",
    categoria: "decoracao",
    preco: 149,
    foto: ilustracao(
      "#E6E4EE",
      '<circle cx="160" cy="124" r="64" fill="#FFFFFF" stroke="#4B4867" stroke-width="10"/><path d="M160 124V88M160 124l26 16" stroke="#4B4867" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "tabua",
    nome: "Tábua de corte em madeira",
    categoria: "cozinha",
    preco: 59.9,
    foto: ilustracao(
      "#ECE5D8",
      '<rect x="84" y="100" width="152" height="80" rx="16" fill="#B98A5A"/><circle cx="216" cy="140" r="8" fill="#ECE5D8"/>',
    ),
  },
];
