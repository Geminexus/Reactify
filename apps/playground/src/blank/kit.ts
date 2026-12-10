import { createKit } from "@geminexus/reactify";

// Bases do playground: a marca e as duas famílias. Anton nos títulos de
// cartaz, números e códigos (papéis de display); Inter no resto. Sem a fonte
// carregada, entram Impact e a fonte do sistema.
export const blankKit = createKit({
  brand: "#0147cd",
  font: {
    sans: "'Inter', system-ui, sans-serif",
    display: "'Anton', Impact, sans-serif",
  },
});
