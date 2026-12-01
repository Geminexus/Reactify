/**
 * Tokens de movimento para a lib `motion`, lidos das variáveis CSS de
 * `tokens.css`. A leitura acontece a cada acesso, então o movimento reduzido
 * (que zera `--duration-*` no CSS) vale aqui sem nenhum outro código.
 *
 * `motion` recebe duração em segundos: use `MOTION.base / 1000`.
 */

type CubicBezier = [number, number, number, number];

// No servidor (SSR) não há animação: a primeira pintura já é o estado final.
function readCssVar(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) throw new Error(`Variável CSS ${name} não definida; tokens.css foi importado?`);
  return value;
}

function readDurationMs(name: string): number {
  const value = readCssVar(name);
  if (value === null) return 0;
  const match = /^([\d.]+)(ms|s)$/.exec(value);
  if (!match) throw new Error(`Duração inválida em ${name}: ${value}`);
  return Number(match[1]) * (match[2] === "s" ? 1000 : 1);
}

function readEasing(name: string): CubicBezier {
  const value = readCssVar(name);
  if (value === null) return [0, 0, 1, 1];
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value);
  const points = match?.[1].split(",").map(Number);
  if (points?.length !== 4 || points.some(Number.isNaN)) {
    throw new Error(`Curva inválida em ${name}: ${value}`);
  }
  return points as CubicBezier;
}

/** Durações em ms: `press` para o toque, `fast`/`base`/`slow` para presença e layout. */
export const MOTION = {
  get press() {
    return readDurationMs("--duration-press");
  },
  get fast() {
    return readDurationMs("--duration-fast");
  },
  get base() {
    return readDurationMs("--duration-base");
  },
  get slow() {
    return readDurationMs("--duration-slow");
  },
};

/** Curvas no formato de `transition.ease` da lib `motion`. */
export const EASING = {
  get enter() {
    return readEasing("--ease-enter");
  },
  get exit() {
    return readEasing("--ease-exit");
  },
};
