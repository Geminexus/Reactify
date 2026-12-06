// No app, `image` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const illustration = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${body}</svg>`,
  )}`;

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
}

export const products: Product[] = [
  {
    sku: "CAN-350",
    name: "Caneca de cerâmica 350 ml",
    category: "Cozinha",
    price: 39.9,
    stock: 214,
    alt: "Caneca de cerâmica terracota",
    image: illustration(
      '<rect width="640" height="360" fill="#EDE6DC"/><rect y="266" width="640" height="94" fill="#E0D6C8"/><ellipse cx="318" cy="270" rx="104" ry="12" fill="#CFC3B2"/><path d="M368 146h24a40 40 0 0 1 0 80h-24" fill="none" stroke="#B0603F" stroke-width="16"/><path d="M232 118h144v124a26 26 0 0 1-26 26h-92a26 26 0 0 1-26-26z" fill="#C7775A"/><ellipse cx="304" cy="118" rx="72" ry="10" fill="#9E5238"/><path d="M254 146v84" stroke="#DA9A7E" stroke-width="10" stroke-linecap="round"/>',
    ),
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    category: "Iluminação",
    price: 189,
    stock: 12,
    alt: "Luminária de mesa com cúpula amarela",
    image: illustration(
      '<rect width="640" height="360" fill="#E2E6EC"/><rect y="270" width="640" height="90" fill="#D3D9E1"/><ellipse cx="420" cy="276" rx="110" ry="14" fill="#F2E4BC"/><rect x="172" y="252" width="128" height="20" rx="10" fill="#3E4650"/><path d="M236 252 286 146 390 112" fill="none" stroke="#56606C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="286" cy="146" r="12" fill="#3E4650"/><g transform="rotate(-24 396 110)"><path d="M376 100h40l34 78H342z" fill="#D2A64B"/><ellipse cx="396" cy="178" rx="54" ry="8" fill="#B88C35"/></g>',
    ),
  },
  {
    sku: "MOC-20L",
    name: "Mochila de lona 20 L",
    category: "Viagem",
    price: 229,
    stock: 0,
    alt: "Mochila de lona azul com bolso frontal",
    image: illustration(
      '<rect width="640" height="360" fill="#EEE4D8"/><rect y="268" width="640" height="92" fill="#E1D4C3"/><ellipse cx="320" cy="272" rx="100" ry="12" fill="#D0C1AC"/><path d="M290 92a30 30 0 0 1 60 0" fill="none" stroke="#4A5E78" stroke-width="12" stroke-linecap="round"/><rect x="236" y="84" width="168" height="186" rx="44" fill="#6F86A0"/><rect x="250" y="100" width="140" height="58" rx="28" fill="#819AB3"/><rect x="264" y="180" width="112" height="76" rx="18" fill="#5B7290"/><rect x="290" y="146" width="14" height="26" rx="4" fill="#D2A64B"/><rect x="336" y="146" width="14" height="26" rx="4" fill="#D2A64B"/>',
    ),
  },
  {
    sku: "GAR-750",
    name: "Garrafa térmica de inox 750 ml",
    category: "Cozinha",
    price: 69.9,
    stock: 3,
    alt: "Garrafa térmica verde de tampa preta",
    image: illustration(
      '<rect width="640" height="360" fill="#E6E3EC"/><rect y="270" width="640" height="90" fill="#D8D4E0"/><ellipse cx="320" cy="274" rx="70" ry="10" fill="#C3BECD"/><rect x="294" y="58" width="52" height="40" rx="10" fill="#3E3A36"/><rect x="284" y="88" width="72" height="186" rx="26" fill="#7C9A86"/><rect x="284" y="134" width="72" height="14" fill="#6A8874"/><rect x="284" y="236" width="72" height="12" fill="#6A8874"/>',
    ),
  },
];
