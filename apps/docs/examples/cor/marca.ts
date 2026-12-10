// A conferência de matiz de uma marca escrita só em CSS, pronta para um teste
// do app: o `createKit` avisa sozinho em dev, o CSS não.
// #region hues
import { checkThemeHues, kitThemeValues } from "@geminexus/reactify/foundations/theme-contrast";

// Um vermelho de marca perto do tijolo do erro.
export const collisions = checkThemeHues({ ...kitThemeValues.light, brand: "#e11d48" });
// → [{ token: "destructive", brandHue: 17.6, tokenHue: 40, distance: 22.4 }]
// #endregion
