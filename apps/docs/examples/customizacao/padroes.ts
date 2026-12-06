import type { KitDefaults } from "@geminexus/reactify";

// Os padrões do app, como um `kit-setup.ts` os escreveria: no app vão nos
// `defaults` do `KitProvider` da raiz; para um trecho, num `KitDefaults`.
// Constante de módulo: um objeto novo a cada render redesenha quem os lê.
export const appDefaults: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "tonal", rounded: "full" },
  ChipGroup: { filter: true },
  Card: { classNames: { header: "border-b border-border pb-3", subtitle: "tabular-nums" } },
};
