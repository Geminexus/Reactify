import { createKit, type KitDefaults } from "@geminexus/reactify";

// Padrões das peças: botão e campo em pílula (o chip já sai em pílula do kit),
// botão no maior tamanho e campo na densidade confortável.
const defaults: KitDefaults = {
  // Variante do app inteiro: botões, campos, chips e cartões preenchidos com a
  // superfície neutra e sem borda, como o protótipo.
  global: { variant: "solo" },
  // A altura do botão segue a densidade confortável do app (ver `theme.css`).
  Button: { rounded: "full" },
  Field: { rounded: "full", density: "comfortable" },
  // Título da janela e da folha no papel de título do app (Anton) e a
  // descrição como a do cabeçalho das páginas (leitura no desktop, interface no
  // celular).
  // No celular, sem o X: fecha tocando fora, arrastando ou pelo "voltar".
  Dialog: {
    closable: { mobile: false },
    classNames: {
      title: "text-heading",
      description: "text-body text-muted-foreground max-md:text-ui",
    },
  },
  // Barra do celular: rótulo com 11px antes da escala, como o protótipo, para
  // caber em telas estreitas.
  BottomNav: {
    classNames: {
      item: "text-[length:calc(0.6875rem*var(--kit-scale-app))]",
      more: "text-[length:calc(0.6875rem*var(--kit-scale-app))]",
    },
  },
  // Rádio como o protótipo: anel de 24px com borda de 2px e, marcado, a borda e
  // o ponto de 12px na cor da marca, sem fundo.
  RadioField: {
    classNames: {
      control:
        "size-6 border-2 border-muted-foreground/60 data-checked:border-primary data-checked:bg-transparent dark:data-checked:bg-transparent [&_[data-slot=radio-group-dot]]:size-3 [&_[data-slot=radio-group-dot]]:bg-primary",
    },
  },
  // Alternador em pílula, com o marcado preenchido na marca, como o botão
  // Entrar.
  ButtonToggle: {
    rounded: "full",
    classNames: {
      pressed: "bg-primary text-primary-foreground shadow-none hover:bg-primary/90",
    },
  },
  // Menu: item em pílula e semibold, como o protótipo, e categoria menor, mais apagada que o texto de apoio (75% do tom),
  // com mais ar acima e menos abaixo.
  Drawer: {
    itemRounded: "full",
    classNames: {
      item: "font-semibold",
      sectionLabel: "pt-2 pb-0 text-muted-foreground/75",
      // Rodapé sem o fio de cima.
      footer: "border-t-0",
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
