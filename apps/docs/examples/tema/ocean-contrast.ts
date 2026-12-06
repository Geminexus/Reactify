import { checkThemeContrast, kitThemeValues } from "@geminexus/reactify/foundations/theme-contrast";

// A conferência do tema "ocean" do exemplo acima, pronta para um teste do app.
// #region check
// Parta dos valores do kit e troque só o que o tema redefine.
const oceanLight = {
  ...kitThemeValues.light,
  primary: "oklch(0.45 0.09 220)",
  "primary-foreground": "oklch(0.985 0 0)",
  "primary-outline": "oklch(0.45 0.09 220)",
  ring: "oklch(0.55 0.09 220)",
};

// Lista vazia: o tema passa. Cada falha traz o par e a razão medida.
export const failures = checkThemeContrast(oceanLight, "light").map(
  ({ pair, ratio }) => `${pair.name}: ${ratio.toFixed(2)} (mínimo ${pair.min})`,
);
// #endregion
