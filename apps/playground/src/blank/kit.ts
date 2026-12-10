import { createKit, type KitDefaults } from "@geminexus/reactify";

// Padrões das peças: botão e campo em pílula. O chip já sai em pílula do kit.
const defaults: KitDefaults = {
  Button: { rounded: "full" },
  Field: { rounded: "full" },
};

// Bases do playground: a marca, as duas famílias e o raio. Anton nos títulos
// de cartaz, números e códigos (papéis de display); Inter no resto. Sem a
// fonte carregada, entram Impact e a fonte do sistema. O raio `lg` multiplica
// a escala do kit por 1,5: cartão, diálogo e gaveta com 24px, menu com 21px e
// imagem pequena com 15px.
export const blankKit = createKit({
  brand: "#0147cd",
  radius: "lg",
  font: {
    sans: "'Inter', system-ui, sans-serif",
    display: "'Anton', Impact, sans-serif",
  },
  defaults,
});
