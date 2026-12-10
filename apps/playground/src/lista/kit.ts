import { createElement } from "react";

import { createKit, type KitDefaults } from "@geminexus/reactify";

// Padrões do app inteiro: só vocabulário do kit, sem classe. É o "tema de
// componentes" da prova: pílulas (`rounded: "full"`), campos em pílula com
// altura de toque, chips de 40 px e ações do cabeçalho em superfície tonal
// (sem contorno), como no canvas.
const defaults: KitDefaults = {
  global: { rounded: "full" },
  // Campo preenchido (fundo tingido), como a pílula do canvas.
  Field: { variant: "filled", rounded: "lg", density: "comfortable" },
  Button: { size: "lg" },
  Chip: { size: "md" },
  ChipGroup: { size: "md", variant: "tonal" },
  Alert: { rounded: "lg" },
  List: { mediaSize: "lg" },
  Avatar: { size: "lg" },
  ScrollRow: { arrows: "auto", gap: "sm" },
  Card: { variant: "tonal" },
  // O título da página em cartaz: o `h1` com o papel de display (o da `Page` é
  // o mesmo do h2; lacuna anotada). O slot troca o `h1` inteiro, então repete
  // o equilíbrio e a quebra do título do kit. As ações do cabeçalho ficam à
  // vista na linha do título (a barra mede o conteúdo; sem isto, recolhe tudo
  // em "…"), em pílula tonal.
  Page: {
    width: "full",
    slots: {
      title: ({ title }) =>
        createElement(
          "h1",
          { className: "text-display text-balance wrap-anywhere text-foreground" },
          title,
        ),
    },
    slotProps: {
      actionBar: { overflowBelow: false, slotProps: { button: { variant: "tonal" } } },
    },
  },
};

// Marca, raio, famílias e densidade: o tema da prova, num objeto só. A
// densidade confortável dá a altura de toque do canvas aos campos, às linhas e
// aos chips.
export const listaKit = createKit({
  brand: "#0147cd",
  radius: "lg",
  density: "comfortable",
  font: {
    sans: "'Inter', ui-sans-serif, system-ui, sans-serif",
    display: "'Anton', 'Impact', ui-sans-serif, sans-serif",
  },
  preferences: { storageKey: "lista-prova", defaults: { theme: "dark" } },
  locale: "pt-BR",
  currency: "BRL",
  display: { mobileBreakpoint: "md" },
  defaults,
});
