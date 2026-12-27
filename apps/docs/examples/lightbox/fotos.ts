// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto; a miniatura e a original são arquivos
// diferentes (`thumb` e `src`).
const picture = (background: string, shape: string, width = 960, height = 540) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="${width}" height="${height}"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  /** A miniatura da grade. */
  thumb: string;
  /** A foto em alta, que a galeria abre. */
  src: string;
  alt: string;
  caption: string;
}

const drawings: Array<Omit<Photo, "thumb" | "src"> & { background: string; shape: string }> = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    caption: "Lona encerada, 22 litros",
    background: "#DCE7F3",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/>',
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    caption: "Bolso lateral para garrafa de até 750 ml",
    background: "#EFE3D3",
    shape:
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#9FB8D3"/>',
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    caption: "Compartimento acolchoado para notebook de 15 polegadas",
    background: "#E8DFD3",
    shape:
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/>',
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    caption: "Alças e costas acolchoadas",
    background: "#DDEBDD",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/>',
  },
];

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = drawings.map(({ background, shape, ...photo }) => ({
  ...photo,
  thumb: picture(background, shape, 480, 270),
  src: picture(background, shape, 1920, 1080),
}));
