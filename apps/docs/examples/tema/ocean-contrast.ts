import { checkThemeContrast, kitThemeValues } from "@geminexus/reactify/foundations/theme-contrast";

// A conferência do tema "ocean" do exemplo acima, pronta para um teste do app
// (o site roda a mesma num teste).
// #region check
// Parta dos valores do kit e troque só o que o tema redefine.
const oceanLight = {
  ...kitThemeValues.light,
  primary: "oklch(0.45 0.09 220)",
  "primary-foreground": "oklch(0.985 0 0)",
  "primary-outline": "oklch(0.45 0.09 220)",
  ring: "oklch(0.55 0.09 220)",
};
const oceanDark = {
  ...kitThemeValues.dark,
  primary: "oklch(0.45 0.09 220)",
  "primary-foreground": "oklch(0.985 0 0)",
  "primary-outline": "oklch(0.78 0.09 220)",
  ring: "oklch(0.7 0.09 220)",
};

// Cada tema com a sua base. Lista vazia: o tema passa; cada falha traz o par
// e a razão medida.
export const failures = [
  ...checkThemeContrast(oceanLight, "light"),
  ...checkThemeContrast(oceanDark, "dark"),
].map(({ pair, ratio }) => `${pair.name}: ${ratio.toFixed(2)} (mínimo ${pair.min})`);
// #endregion
