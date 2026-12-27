/*
 * As contas dos gráficos do kit (`BarChart`, `LineChart`, `DonutChart`):
 * escala linear com marcas redondas, faixas das categorias e o arco da rosca.
 * Funções puras, sem DOM. Interno.
 */

/** O eixo de valores: o domínio já arredondado e as marcas dele. */
export interface NiceScale {
  min: number;
  max: number;
  ticks: number[];
}

// Passos "redondos" por década: 1, 2, 2,5, 5 e 10.
const STEPS = [1, 2, 2.5, 5, 10];

function niceStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / power;
  return (STEPS.find((step) => step >= fraction - 1e-9) ?? 10) * power;
}

/**
 * O eixo de valores para o intervalo dado: o piso e o teto arredondados para
 * fora até uma marca, com cerca de `count` marcas redondas (0, 20 mil, 40
 * mil…). O intervalo sem tamanho (todos os valores iguais, ou vazio) ganha um
 * teto acima do valor, para a série não ficar colada na borda.
 */
export function niceScale(low: number, high: number, count = 5): NiceScale {
  let min = Number.isFinite(low) ? low : 0;
  let max = Number.isFinite(high) ? high : 0;
  if (min > max) [min, max] = [max, min];
  if (min === max) {
    if (max === 0) max = 1;
    else if (max > 0) min = 0;
    else max = 0;
  }
  const step = niceStep((max - min) / Math.max(1, count));
  const first = Math.floor(min / step + 1e-9) * step;
  const last = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  // O arredondamento tira o resto do ponto flutuante (0,30000000000000004).
  const digits = Math.max(0, -Math.floor(Math.log10(step)) + 2);
  for (let value = first; value <= last + step / 2; value += step) {
    ticks.push(Number(value.toFixed(digits)));
  }
  return { min: ticks[0], max: ticks[ticks.length - 1], ticks };
}

/** A posição de um valor do domínio no intervalo de pixels (que pode ser invertido). */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): (value: number) => number {
  const span = domain[1] - domain[0] || 1;
  return (value) => range[0] + ((value - domain[0]) / span) * (range[1] - range[0]);
}

/** As faixas de `count` categorias num intervalo: o início de cada uma e a largura útil. */
export interface BandScale {
  /** A largura da faixa inteira (com o respiro). */
  step: number;
  /** A largura útil, sem o respiro entre as faixas. */
  bandwidth: number;
  /** O início da parte útil da faixa de índice `index`. */
  start: (index: number) => number;
  /** O centro da faixa de índice `index`. */
  center: (index: number) => number;
  /** O índice da faixa em que a posição cai (preso ao intervalo). */
  indexAt: (position: number) => number;
}

/** Faixas iguais para as categorias, com `padding` (fração da faixa) de respiro. */
export function bandScale(
  count: number,
  range: readonly [number, number],
  padding = 0.3,
): BandScale {
  const total = range[1] - range[0];
  const step = total / Math.max(1, count);
  const bandwidth = step * (1 - padding);
  return {
    step,
    bandwidth,
    start: (index) => range[0] + index * step + (step - bandwidth) / 2,
    center: (index) => range[0] + index * step + step / 2,
    indexAt: (position) =>
      Math.min(Math.max(0, count - 1), Math.max(0, Math.floor((position - range[0]) / step))),
  };
}

/**
 * De quantas em quantas categorias o rótulo aparece para não sobrepor o
 * vizinho: 1 mostra todos; 2, um sim e um não. `labelWidth` é a largura do
 * maior rótulo e `step`, a da faixa.
 */
export function labelStride(labelWidth: number, step: number, gap = 8): number {
  if (step <= 0) return 1;
  return Math.max(1, Math.ceil((labelWidth + gap) / step));
}

/** Largura aproximada de um texto de eixo, em px, pelo número de caracteres. */
export function textWidth(text: string, charWidth = 6.6): number {
  return text.length * charWidth;
}

function polar(cx: number, cy: number, radius: number, angle: number): [number, number] {
  // O ângulo 0 fica no topo e cresce no sentido horário.
  const radians = ((angle - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
}

/**
 * O caminho de uma fatia de rosca entre dois ângulos (em graus, do topo, no
 * sentido horário), com raio de fora e de dentro (0 faz a fatia de pizza). A
 * volta inteira sai como dois arcos, porque um arco de 360° não desenha.
 */
export function arcPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
): string {
  const sweep = Math.min(359.999, Math.max(0, end - start));
  const stop = start + sweep;
  const large = sweep > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, outer, start);
  const [x2, y2] = polar(cx, cy, outer, stop);
  const fmt = (value: number) => Number(value.toFixed(3));
  if (inner <= 0) {
    return `M${fmt(cx)},${fmt(cy)} L${fmt(x1)},${fmt(y1)} A${outer},${outer} 0 ${large} 1 ${fmt(x2)},${fmt(y2)} Z`;
  }
  const [x3, y3] = polar(cx, cy, inner, stop);
  const [x4, y4] = polar(cx, cy, inner, start);
  return `M${fmt(x1)},${fmt(y1)} A${outer},${outer} 0 ${large} 1 ${fmt(x2)},${fmt(y2)} L${fmt(x3)},${fmt(y3)} A${inner},${inner} 0 ${large} 0 ${fmt(x4)},${fmt(y4)} Z`;
}

/** Curva suave pelos pontos, sem passar do valor (Catmull-Rom com tensão baixa, em Bézier). */
export function smoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  let path = `M${points[0].x},${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const after = points[Math.min(points.length - 1, index + 2)];
    const tension = 1 / 6;
    const c1x = current.x + (next.x - previous.x) * tension;
    const c2x = next.x - (after.x - current.x) * tension;
    // O controle fica entre os dois pontos na vertical: a curva não ultrapassa
    // o pico nem o vale (o gráfico não inventa valor).
    const low = Math.min(current.y, next.y);
    const high = Math.max(current.y, next.y);
    const c1y = Math.min(high, Math.max(low, current.y + (next.y - previous.y) * tension));
    const c2y = Math.min(high, Math.max(low, next.y - (after.y - current.y) * tension));
    path += ` C${c1x},${c1y} ${c2x},${c2y} ${next.x},${next.y}`;
  }
  return path;
}

/** Linha reta pelos pontos. */
export function straightPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
}
