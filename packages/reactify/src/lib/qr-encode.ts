/*
 * Codificador de código QR (ISO/IEC 18004, modelo 2), sem dependência: modo
 * byte em UTF-8, as versões 1 a 40, os quatro níveis de correção de erro
 * (Reed-Solomon) e as oito máscaras, com a menor penalidade escolhida. É o
 * que a peça `QrCode` e os helpers `qrCodeMatrix` e `qrCodeSvg` usam.
 *
 * Só o modo byte: ele cobre qualquer texto (endereço, texto com acento,
 * carga de pagamento). Os modos numérico e alfanumérico só encolheriam um
 * pouco o código de entradas muito específicas.
 */

/** O nível de correção de erro: quanto do código pode sumir e ele ainda ler. */
export type QrErrorLevel = "L" | "M" | "Q" | "H";

/** O código QR pronto para desenhar. */
export interface QrMatrix {
  /** O lado do código, em módulos (21 na versão 1, 177 na 40), sem a margem. */
  size: number;
  /** A versão, de 1 a 40: a menor em que o valor coube. */
  version: number;
  /** O nível de correção de erro usado. */
  level: QrErrorLevel;
  /** A máscara escolhida, de 0 a 7. */
  mask: number;
  /** Os módulos, linha a linha: `modules[y][x]` é `true` no módulo escuro. */
  modules: boolean[][];
}

/** O que `qrCodeMatrix` aceita além do valor. */
export interface QrMatrixOptions {
  /**
   * A correção de erro: `L` recupera cerca de 7% do código, `M` 15%, `Q` 25% e
   * `H` 30%. Mais correção dá um código mais denso. Padrão: `"M"`.
   */
  level?: QrErrorLevel | undefined;
}

/** O maior valor que cabe num código QR, em bytes de UTF-8, por nível. */
export const qrMaxBytes: Record<QrErrorLevel, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

const levelOrder: readonly QrErrorLevel[] = ["L", "M", "Q", "H"];
// Os dois bits do nível na informação de formato.
const levelFormatBits: Record<QrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };

// Códigos de correção por bloco, por nível e versão (índice 0 não existe).
// prettier-ignore
const eccPerBlock: Record<QrErrorLevel, readonly number[]> = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};

// Blocos de correção, por nível e versão.
// prettier-ignore
const eccBlocks: Record<QrErrorLevel, readonly number[]> = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

// Os módulos que sobram para dados e correção, tirados os padrões de função.
function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const alignments = Math.floor(version / 7) + 2;
    result -= (25 * alignments - 10) * alignments - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function dataCodewords(version: number, level: QrErrorLevel): number {
  return (
    Math.floor(rawDataModules(version) / 8) -
    (eccPerBlock[level][version] as number) * (eccBlocks[level][version] as number)
  );
}

// ── Reed-Solomon sobre GF(2^8), polinômio 0x11D ─────────────────────────────

function gfMultiply(x: number, y: number): number {
  let z = 0;
  for (let bit = 7; bit >= 0; bit--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> bit) & 1) * x;
  }
  return z;
}

function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j] as number, root);
      if (j + 1 < degree) result[j] = (result[j] as number) ^ (result[j + 1] as number);
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function rsRemainder(data: readonly number[], divisor: readonly number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number);
    result.push(0);
    divisor.forEach((coefficient, index) => {
      result[index] = (result[index] as number) ^ gfMultiply(coefficient, factor);
    });
  }
  return result;
}

// ── dados: modo byte, terminador, enchimento, blocos intercalados ───────────

// A menor versão em que o valor cabe no nível pedido; `undefined` se nenhuma.
function fitVersion(byteLength: number, level: QrErrorLevel): number | undefined {
  for (let version = 1; version <= 40; version++) {
    const countBits = version <= 9 ? 8 : 16;
    if (4 + countBits + byteLength * 8 <= dataCodewords(version, level) * 8) return version;
  }
  return undefined;
}

function dataBytes(bytes: Uint8Array, version: number, level: QrErrorLevel): number[] {
  const capacity = dataCodewords(version, level) * 8;
  const bits: number[] = [];
  const append = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  append(0b0100, 4);
  append(bytes.length, version <= 9 ? 8 : 16);
  for (const byte of bytes) append(byte, 8);
  // O terminador (até quatro zeros) e o que falta para fechar o byte.
  append(0, Math.min(4, capacity - bits.length));
  append(0, (8 - (bits.length % 8)) % 8);
  // O enchimento alterna 0xEC e 0x11 até a capacidade.
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) append(pad, 8);
  const result = new Array<number>(bits.length / 8).fill(0);
  bits.forEach((bit, index) => {
    result[index >>> 3] = (result[index >>> 3] as number) | (bit << (7 - (index & 7)));
  });
  return result;
}

function interleaveWithEcc(data: readonly number[], version: number, level: QrErrorLevel) {
  const blockCount = eccBlocks[level][version] as number;
  const eccLength = eccPerBlock[level][version] as number;
  const rawCodewords = Math.floor(rawDataModules(version) / 8);
  const shortBlocks = blockCount - (rawCodewords % blockCount);
  const shortLength = Math.floor(rawCodewords / blockCount);
  const divisor = rsDivisor(eccLength);
  const blocks: number[][] = [];
  for (let index = 0, offset = 0; index < blockCount; index++) {
    const length = shortLength - eccLength + (index < shortBlocks ? 0 : 1);
    const block = data.slice(offset, offset + length);
    offset += length;
    const ecc = rsRemainder(block, divisor);
    // O bloco curto ganha uma casa vazia, pulada ao intercalar.
    if (index < shortBlocks) block.push(0);
    blocks.push(block.concat(ecc));
  }
  const result: number[] = [];
  const width = (blocks[0] as number[]).length;
  for (let column = 0; column < width; column++) {
    blocks.forEach((block, index) => {
      if (column !== shortLength - eccLength || index >= shortBlocks) {
        result.push(block[column] as number);
      }
    });
  }
  return result;
}

// ── a grade: padrões de função, dados em ziguezague, máscara ────────────────

interface Grid {
  size: number;
  /** 1 no módulo escuro. */
  dark: Uint8Array;
  /** 1 no módulo de função (não leva dado nem máscara). */
  reserved: Uint8Array;
}

function setFunction(grid: Grid, x: number, y: number, dark: boolean) {
  grid.dark[y * grid.size + x] = dark ? 1 : 0;
  grid.reserved[y * grid.size + x] = 1;
}

function alignmentPositions(version: number, size: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const result = [6];
  for (let position = size - 7; result.length < count; position -= step) {
    result.splice(1, 0, position);
  }
  return result;
}

function drawFinder(grid: Grid, centerX: number, centerY: number) {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const x = centerX + dx;
      const y = centerY + dy;
      if (x < 0 || x >= grid.size || y < 0 || y >= grid.size) continue;
      const distance = Math.max(Math.abs(dx), Math.abs(dy));
      setFunction(grid, x, y, distance !== 2 && distance !== 4);
    }
  }
}

function drawFormat(grid: Grid, level: QrErrorLevel, mask: number) {
  const data = (levelFormatBits[level] << 3) | mask;
  let remainder = data;
  for (let i = 0; i < 10; i++) remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
  const bits = ((data << 10) | remainder) ^ 0x5412;
  const bit = (index: number) => ((bits >>> index) & 1) !== 0;
  const { size } = grid;
  // A primeira cópia, em volta do canto de cima à esquerda.
  for (let i = 0; i <= 5; i++) setFunction(grid, 8, i, bit(i));
  setFunction(grid, 8, 7, bit(6));
  setFunction(grid, 8, 8, bit(7));
  setFunction(grid, 7, 8, bit(8));
  for (let i = 9; i < 15; i++) setFunction(grid, 14 - i, 8, bit(i));
  // A segunda, dividida entre os outros dois cantos, e o módulo sempre escuro.
  for (let i = 0; i < 8; i++) setFunction(grid, size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) setFunction(grid, 8, size - 15 + i, bit(i));
  setFunction(grid, 8, size - 8, true);
}

function drawVersion(grid: Grid, version: number) {
  if (version < 7) return;
  let remainder = version;
  for (let i = 0; i < 12; i++) remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1f25);
  const bits = (version << 12) | remainder;
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >>> i) & 1) !== 0;
    const a = grid.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunction(grid, a, b, dark);
    setFunction(grid, b, a, dark);
  }
}

function drawFunctionPatterns(grid: Grid, version: number, level: QrErrorLevel) {
  const { size } = grid;
  for (let i = 0; i < size; i++) {
    setFunction(grid, 6, i, i % 2 === 0);
    setFunction(grid, i, 6, i % 2 === 0);
  }
  drawFinder(grid, 3, 3);
  drawFinder(grid, size - 4, 3);
  drawFinder(grid, 3, size - 4);
  const positions = alignmentPositions(version, size);
  const last = positions.length - 1;
  positions.forEach((x, i) => {
    positions.forEach((y, j) => {
      // Os três cantos são dos localizadores.
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunction(grid, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    });
  });
  // A máscara certa entra depois; aqui só reserva as casas do formato.
  drawFormat(grid, level, 0);
  drawVersion(grid, version);
}

function drawCodewords(grid: Grid, codewords: readonly number[]) {
  const { size } = grid;
  let index = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    // A coluna 6 é a do padrão de sincronismo.
    if (right === 6) right = 5;
    for (let vertical = 0; vertical < size; vertical++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vertical : vertical;
        const cell = y * size + x;
        if (grid.reserved[cell] === 0 && index < codewords.length * 8) {
          grid.dark[cell] = ((codewords[index >>> 3] as number) >>> (7 - (index & 7))) & 1;
          index++;
        }
      }
    }
  }
}

const maskTests: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Aplicar duas vezes a mesma máscara desfaz (é um ou-exclusivo).
function applyMask(grid: Grid, mask: number) {
  const test = maskTests[mask] as (x: number, y: number) => boolean;
  for (let y = 0; y < grid.size; y++) {
    for (let x = 0; x < grid.size; x++) {
      const cell = y * grid.size + x;
      if (grid.reserved[cell] === 0 && test(x, y))
        grid.dark[cell] = (grid.dark[cell] as number) ^ 1;
    }
  }
}

// ── penalidade (as quatro regras da norma) ──────────────────────────────────

const PENALTY_RUN = 3;
const PENALTY_BLOCK = 3;
const PENALTY_FINDER = 40;
const PENALTY_BALANCE = 10;

function pushRun(history: number[], length: number, size: number) {
  // A primeira corrida conta com a borda clara de fora do código.
  history.pop();
  history.unshift(history[0] === 0 ? length + size : length);
}

// Quantas vezes a proporção 1:1:3:1:1 do localizador aparece, com a folga clara.
function finderMatches(history: readonly number[]): number {
  const [h0, h1, h2, h3, h4, h5, h6] = history as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const core = h1 > 0 && h2 === h1 && h3 === h1 * 3 && h4 === h1 && h5 === h1;
  return (core && h0 >= h1 * 4 && h6 >= h1 ? 1 : 0) + (core && h6 >= h1 * 4 && h0 >= h1 ? 1 : 0);
}

// A penalidade de uma linha ou coluna: corridas longas e falsos localizadores.
function linePenalty(size: number, darkAt: (index: number) => boolean): number {
  let result = 0;
  let runDark = false;
  let run = 0;
  const history = [0, 0, 0, 0, 0, 0, 0];
  for (let index = 0; index < size; index++) {
    if (darkAt(index) === runDark) {
      run++;
      if (run === 5) result += PENALTY_RUN;
      else if (run > 5) result++;
    } else {
      pushRun(history, run, size);
      if (!runDark) result += finderMatches(history) * PENALTY_FINDER;
      runDark = darkAt(index);
      run = 1;
    }
  }
  // O fim da linha: fecha a corrida escura e soma a borda clara de fora.
  if (runDark) {
    pushRun(history, run, size);
    run = 0;
  }
  pushRun(history, run + size, size);
  return result + finderMatches(history) * PENALTY_FINDER;
}

function penalty(grid: Grid): number {
  const { size, dark } = grid;
  let result = 0;
  for (let y = 0; y < size; y++) result += linePenalty(size, (x) => dark[y * size + x] === 1);
  for (let x = 0; x < size; x++) result += linePenalty(size, (y) => dark[y * size + x] === 1);
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const color = dark[y * size + x];
      if (
        color === dark[y * size + x + 1] &&
        color === dark[(y + 1) * size + x] &&
        color === dark[(y + 1) * size + x + 1]
      ) {
        result += PENALTY_BLOCK;
      }
    }
  }
  let darkCount = 0;
  for (const cell of dark) darkCount += cell;
  const total = size * size;
  const steps = Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1;
  return result + steps * PENALTY_BALANCE;
}

/**
 * O código QR de um texto: a grade de módulos, na menor versão em que o valor
 * cabe no nível pedido. O texto vai em UTF-8 (modo byte), então acento e
 * emoji leem certo. Lança `RangeError` quando o valor é vazio ou passa do que
 * cabe num código (`qrMaxBytes`: 2953 bytes em `L`, 1273 em `H`).
 *
 * É o que a peça `QrCode` desenha; use direto para desenhar o código de outro
 * jeito (canvas, PDF, impressão).
 *
 * @example
 * const { size, modules } = qrCodeMatrix("https://loja.example.com/pedidos/1042");
 * modules[0][0]; // true: o canto do localizador
 */
export function qrCodeMatrix(value: string, options: QrMatrixOptions = {}): QrMatrix {
  const level = options.level ?? "M";
  if (!levelOrder.includes(level)) {
    throw new RangeError(
      `qrCodeMatrix: nível "${String(level)}" inválido. Use "L", "M", "Q" ou "H".`,
    );
  }
  if (typeof value !== "string" || value === "") {
    throw new RangeError(
      "qrCodeMatrix: o valor está vazio. Passe o texto ou o endereço do código.",
    );
  }
  const bytes = new TextEncoder().encode(value);
  const version = fitVersion(bytes.length, level);
  if (version === undefined) {
    throw new RangeError(
      `qrCodeMatrix: o valor tem ${bytes.length} bytes e o nível "${level}" comporta até ${qrMaxBytes[level]}. Encurte o valor (um endereço curto, um id) ou baixe o nível.`,
    );
  }
  const size = version * 4 + 17;
  const grid: Grid = {
    size,
    dark: new Uint8Array(size * size),
    reserved: new Uint8Array(size * size),
  };
  drawFunctionPatterns(grid, version, level);
  drawCodewords(grid, interleaveWithEcc(dataBytes(bytes, version, level), version, level));
  // A máscara de menor penalidade; no empate, a de menor número.
  let mask = 0;
  let lowest = Infinity;
  for (let candidate = 0; candidate < 8; candidate++) {
    applyMask(grid, candidate);
    drawFormat(grid, level, candidate);
    const score = penalty(grid);
    if (score < lowest) {
      lowest = score;
      mask = candidate;
    }
    applyMask(grid, candidate);
  }
  applyMask(grid, mask);
  drawFormat(grid, level, mask);
  const modules: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) row.push(grid.dark[y * size + x] === 1);
    modules.push(row);
  }
  return { size, version, level, mask, modules };
}

/**
 * O traçado SVG (`d` de um `<path>`) dos módulos escuros, com a margem em
 * módulos: uma corrida horizontal vira um retângulo só. A área do desenho é
 * `size + margin * 2` de lado.
 *
 * @internal
 */
export function qrPath(matrix: QrMatrix, margin: number): string {
  const parts: string[] = [];
  matrix.modules.forEach((row, y) => {
    let start = -1;
    for (let x = 0; x <= row.length; x++) {
      const dark = x < row.length && row[x] === true;
      if (dark && start < 0) start = x;
      if (!dark && start >= 0) {
        parts.push(`M${start + margin} ${y + margin}h${x - start}v1h${start - x}z`);
        start = -1;
      }
    }
  });
  return parts.join("");
}

/** O que `qrCodeSvg` aceita além do valor. */
export interface QrSvgOptions extends QrMatrixOptions {
  /** O lado da imagem, em pixels. Padrão: `256`. */
  size?: number | undefined;
  /** A zona de silêncio em volta, em módulos. Padrão: `4`. */
  margin?: number | undefined;
  /** A cor dos módulos. Padrão: `"#000000"`. */
  color?: string | undefined;
  /** A cor do fundo. Padrão: `"#ffffff"`. */
  background?: string | undefined;
}

const escapeAttribute = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * O código QR como texto SVG, pronto para baixar ou gravar num arquivo. Lança
 * `RangeError` nos mesmos casos de `qrCodeMatrix`.
 *
 * @example
 * const svg = qrCodeSvg("https://loja.example.com/pedidos/1042", { size: 512 });
 * const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
 */
export function qrCodeSvg(value: string, options: QrSvgOptions = {}): string {
  const { size = 256, margin = 4, color = "#000000", background = "#ffffff", level } = options;
  const matrix = qrCodeMatrix(value, { level });
  const side = matrix.size + margin * 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges">` +
    `<rect width="${side}" height="${side}" fill="${escapeAttribute(background)}"/>` +
    `<path d="${qrPath(matrix, margin)}" fill="${escapeAttribute(color)}"/>` +
    `</svg>`
  );
}
