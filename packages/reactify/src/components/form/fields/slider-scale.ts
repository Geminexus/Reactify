import { warnOnce } from "../../../lib/dev-warning";

/**
 * A escala de uma régua: como a posição do polegar (de 0 a 1 ao longo da
 * régua) vira valor, e de volta. As duas funções são crescentes e inversas
 * uma da outra.
 */
export interface SliderScale {
  /** O valor na posição dada (0 no começo da régua, 1 no fim). */
  toValue: (position: number) => number;
  /** A posição (de 0 a 1) do valor dado. */
  toPosition: (value: number) => number;
}

/** O que o campo aceita em `scale`: `linear` (padrão), `log` ou as duas funções. */
export type SliderScaleConfig = "linear" | "log" | SliderScale;

/** Em quantas posições a régua não linear é dividida (o passo do ponteiro). */
export const SCALE_POSITIONS = 1000;
/** O passo do teclado, em posições: 1% da régua por seta. */
export const SCALE_KEY_STEP = 10;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A escala logarítmica entre `min` e `max` (os dois maiores que zero). */
function logScale(min: number, max: number): SliderScale {
  const ratio = Math.log(max / min);
  return {
    toValue: (position) => min * Math.exp(ratio * position),
    toPosition: (value) => Math.log(value / min) / ratio,
  };
}

/**
 * A escala em uso, ou `null` quando a régua é linear (o caminho de sempre, sem
 * conversão). `log` com `min` em zero ou negativo não tem como existir: avisa
 * em dev e fica linear.
 */
export function resolveScale(
  scale: SliderScaleConfig | undefined,
  min: number,
  max: number,
  field: string,
): SliderScale | null {
  if (scale === undefined || scale === "linear") return null;
  if (scale !== "log") return scale;
  if (min > 0 && max > min) return logScale(min, max);
  warnOnce(
    `Slider "${field}": \`scale: "log"\` pede \`min\` maior que zero e \`max\` maior que \`min\` (recebeu ${min} e ${max}); a régua ficou linear. Corrija a faixa ou passe as funções da escala.`,
  );
  return null;
}

/**
 * A conversão entre o valor do campo e a posição inteira que a régua usa por
 * dentro (de 0 a `SCALE_POSITIONS`), para uma escala não linear. O valor sai
 * arredondado ao `step` e preso à faixa.
 */
export function scaleConverter(scale: SliderScale, min: number, max: number, step: number) {
  const round = (value: number) => {
    if (!(step > 0)) return value;
    // O arredondamento parte de `min`, e as casas do `step` evitam 0,30000000000000004.
    const decimals = (String(step).split(".")[1] ?? "").length;
    return Number((min + Math.round((value - min) / step) * step).toFixed(decimals));
  };
  return {
    toPosition: (value: number) =>
      Math.round(clamp(scale.toPosition(clamp(value, min, max)), 0, 1) * SCALE_POSITIONS),
    toValue: (position: number) =>
      clamp(round(scale.toValue(clamp(position, 0, SCALE_POSITIONS) / SCALE_POSITIONS)), min, max),
  };
}
