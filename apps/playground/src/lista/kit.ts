import { createKit, type KitDefaults } from "@geminexus/reactify";

// Padrões do app inteiro: só vocabulário do kit, sem classe. É o "tema de
// componentes" da prova: pílulas (`rounded: "full"`), campos em pílula e
// chips grandes, como no canvas.
const defaults: KitDefaults = {
  global: { rounded: "full" },
  Field: { variant: "outlined", rounded: "full" },
  Chip: { size: "lg" },
  ChipGroup: { size: "lg" },
  Alert: { rounded: "lg" },
  List: { mediaSize: "lg" },
  Avatar: { size: "lg" },
  ScrollRow: { arrows: "auto", gap: "sm" },
  Card: { variant: "tonal" },
  // As ações do cabeçalho ficam à vista na linha do título (a barra mede o
  // conteúdo; sem isto, recolhe tudo em "…").
  Page: { width: "full", slotProps: { actionBar: { overflowBelow: false } } },
};

// Marca, raio e famílias: o tema da prova, num objeto só.
export const listaKit = createKit({
  brand: "#0147cd",
  radius: "lg",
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
