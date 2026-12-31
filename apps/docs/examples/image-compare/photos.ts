// Fotos ilustradas em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto.
const picture = (width: number, height: number, content: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${content}</svg>`,
  )}`;

// A mesma caneca nas duas fotos: muda a luz, o fundo e a bancada.
const mug = (body: string, shade: string) =>
  `<rect x="520" y="230" width="220" height="280" rx="26" fill="${body}"/><path d="M740 290h40a58 58 0 0 1 0 116h-40" fill="none" stroke="${body}" stroke-width="30"/><rect x="520" y="230" width="60" height="280" rx="26" fill="${shade}" opacity="0.35"/>`;

/** A foto do produto como chegou do estúdio e depois do tratamento. */
export const productPhoto = {
  before: {
    src: picture(
      1280,
      720,
      `<rect width="1280" height="720" fill="#A9A294"/><rect y="520" width="1280" height="200" fill="#8E8778"/><path d="M0 0h1280v120L0 260z" fill="#9A9385"/><ellipse cx="640" cy="528" rx="210" ry="26" fill="#6F695D"/>${mug("#5C6E80", "#3E4A57")}<circle cx="250" cy="600" r="46" fill="#7D7669"/><path d="M960 560c60-30 120 20 190-10" fill="none" stroke="#6F695D" stroke-width="10"/><rect x="1010" y="120" width="150" height="100" rx="8" fill="#B8B1A2"/>`,
    ),
    alt: "Caneca na bancada, foto original: luz amarelada, fundo cinza e um cabo ao lado",
  },
  after: {
    src: picture(
      1280,
      720,
      `<rect width="1280" height="720" fill="#EAF1F8"/><rect y="520" width="1280" height="200" fill="#D5E1EE"/><ellipse cx="640" cy="528" rx="190" ry="18" fill="#B9CBDD"/>${mug("#2C6DB3", "#1D4F86")}`,
    ),
    alt: "A mesma caneca, foto tratada: fundo claro e limpo, azul vivo e sombra suave",
  },
};

// Uma estante vista de cima: o retângulo e as prateleiras.
const shelf = (x: number, y: number, fill: string, turn = 0) =>
  `<g transform="rotate(${turn} ${x + 110} ${y + 35})"><rect x="${x}" y="${y}" width="220" height="70" rx="8" fill="${fill}"/><path d="M${x + 55} ${y}v70M${x + 110} ${y}v70M${x + 165} ${y}v70" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="4"/></g>`;

const floor = (content: string) =>
  `<rect width="960" height="720" fill="#F1EDE4"/><rect x="24" y="24" width="912" height="672" rx="12" fill="none" stroke="#8B8577" stroke-width="8"/><rect x="420" y="664" width="120" height="40" fill="#F1EDE4"/>${content}`;

/** A planta do estoque antes e depois da reorganização, vista de cima. */
export const stockPlan = {
  before: {
    src: picture(
      960,
      720,
      floor(
        `${shelf(80, 90, "#B98A5A", -8)}${shelf(380, 70, "#B98A5A", 12)}${shelf(660, 140, "#B98A5A", -20)}${shelf(120, 300, "#B98A5A", 24)}${shelf(470, 330, "#B98A5A", -6)}${shelf(640, 480, "#B98A5A", 15)}${shelf(160, 520, "#B98A5A", -14)}<rect x="400" y="500" width="90" height="90" rx="6" fill="#C9674A"/><rect x="330" y="200" width="70" height="70" rx="6" fill="#C9674A"/>`,
      ),
    ),
    alt: "Planta do estoque antes: sete estantes em ângulos diferentes e dois paletes no meio do caminho",
  },
  after: {
    src: picture(
      960,
      720,
      floor(
        `${shelf(80, 90, "#4F7F52")}${shelf(370, 90, "#4F7F52")}${shelf(660, 90, "#4F7F52")}${shelf(80, 270, "#4F7F52")}${shelf(370, 270, "#4F7F52")}${shelf(660, 270, "#4F7F52")}${shelf(80, 450, "#4F7F52")}<path d="M330 610h540" stroke="#3D6FA8" stroke-width="10" stroke-dasharray="24 16"/><rect x="700" y="450" width="80" height="80" rx="6" fill="#3D6FA8"/><rect x="800" y="450" width="80" height="80" rx="6" fill="#3D6FA8"/>`,
      ),
    ),
    alt: "Planta do estoque depois: estantes em três fileiras alinhadas, corredor livre e os paletes junto à doca",
  },
};
