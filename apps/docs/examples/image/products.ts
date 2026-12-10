// Fotos ilustradas em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto do produto.
const picture = (width: number, height: number, background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Product {
  id: string;
  name: string;
  price: string;
  photo?: string;
}

export const products: Product[] = [
  {
    id: "caneca",
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 49,90",
    photo: picture(
      480,
      480,
      "#E8DFD3",
      '<rect x="150" y="150" width="150" height="190" rx="18" fill="#3D6FA8"/><path d="M300 190h28a40 40 0 0 1 0 80h-28" fill="none" stroke="#3D6FA8" stroke-width="22"/><ellipse cx="240" cy="355" rx="130" ry="14" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "mochila",
    name: "Mochila de lona com bolso para notebook de até 15 polegadas",
    price: "R$ 289,00",
    photo: picture(
      480,
      480,
      "#DCE7F3",
      '<rect x="140" y="120" width="200" height="250" rx="40" fill="#4F7F52"/><rect x="175" y="240" width="130" height="90" rx="14" fill="#3F6842"/><path d="M190 120v-24a50 50 0 0 1 100 0v24" fill="none" stroke="#3F6842" stroke-width="16"/>',
    ),
  },
  { id: "luminaria", name: "Luminária de mesa articulada", price: "R$ 159,00" },
  {
    id: "vaso",
    name: "Vaso de barro",
    price: "R$ 79,90",
    photo: picture(
      480,
      480,
      "#EFE3D3",
      '<path d="M190 140h100l-12 40c50 30 60 120 20 180H182c-40-60-30-150 20-180z" fill="#B0603F"/><path d="M240 140c-10-40 10-70 40-90" fill="none" stroke="#4F7F52" stroke-width="10"/>',
    ),
  },
];

/** A vitrine da loja, larga (16:9). */
export const banner = picture(
  1280,
  720,
  "#DCE7F3",
  '<circle cx="1010" cy="200" r="120" fill="#F1C7A8"/><path d="M0 560l280-220 240 170 200-130 560 300v40H0z" fill="#4F7F52"/><path d="M0 640l360-160 320 120 600-60v180H0z" fill="#3F6842"/>',
);

/** Uma foto que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
