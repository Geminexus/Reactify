import { createKit, type KitDefaults } from "@geminexus/reactify";

// Padrões das peças: botão e campo em pílula (o chip já sai em pílula do kit),
// botão no maior tamanho e campo na densidade confortável.
const defaults: KitDefaults = {
  // Variante do app inteiro: botões, campos, chips e cartões preenchidos com a
  // cor da superfície, como o protótipo.
  global: { variant: "tonal" },
  // O kit para o botão em 40px no desktop (o `lg`); a classe o leva aos 48px
  // da densidade confortável do app (ver `theme.css`).
  Button: { rounded: "full", size: "lg", className: "md:h-(--density-comfortable-field-height)" },
  // A `global.variant` não alcança o campo: o tonal vai na chave dele.
  Field: { variant: "tonal", rounded: "full", density: "comfortable" },
  // Menu: item em pílula e semibold, como o protótipo (o kit não tem `rounded` no
  // item), e
  // categoria menor, mais apagada que o texto de apoio (75% do tom), com mais
  // ar acima e menos abaixo. O número do item herda a cor do item (o kit o pinta
  // de branco e não tem parte para ele).
  Drawer: {
    classNames: {
      item: "rounded-full font-semibold [&_.text-count]:text-inherit",
      sectionLabel: "pt-2 pb-0 text-muted-foreground/75",
    },
  },
};

// Bases do playground: a marca, as duas famílias e o raio. Anton nos títulos
// de cartaz, números e códigos (papéis de display); Inter no resto. Sem a
// fonte carregada, entram Impact e a fonte do sistema. O raio `lg` multiplica
// a escala do kit por 1,5: cartão, diálogo e gaveta com 24px, menu com 21px e
// imagem pequena com 15px. A escala 1,0667 deixa o texto um degrau acima do
// padrão também no desktop (corpo de 15 para 16px); no celular já era essa.
// O tema abre escuro, como o protótipo; a escolha da pessoa fica salva.
export const blankKit = createKit({
  brand: "#0147cd",
  radius: "lg",
  scale: 1.0667,
  density: "comfortable",
  font: {
    sans: "'Inter', system-ui, sans-serif",
    display: "'Anton', Impact, sans-serif",
  },
  preferences: { storageKey: "playground", defaults: { theme: "dark" } },
  locale: "pt-BR",
  currency: "BRL",
  defaults,
});
