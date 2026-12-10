---
"@geminexus/reactify": minor
---

Tema e tipografia: neutros, seleção, link e destaque derivados das entradas; papéis `label`, `count` e `code`; camada base opcional.

- Novo: a entrada `--neutral`, ao lado de `--brand` e `--brand-accent` (em `:where(:root)`). Fundo, tinta, cartão, borda, entrada, barra lateral, `--chart-2` e sombras saem dela; o padrão é o literal da marca padrão, então os neutros não mudam ao trocar a marca. `:root { --neutral: var(--brand) }` os tinge pela marca (para seguir a marca de um `ThemeScope`, declare em `:root, .light, .dark`).
- `--accent` e `--sidebar-accent` (hover, item atual, item ativo da navegação) passam a derivar da `--brand`, e `--brand-accent-foreground` do `--brand-accent`: troque o acento e o texto teal acompanha. Com marca própria, o hover, o item atual e o item ativo da navegação passam a ter a tinta da marca (antes, um cinza frio fixo). Com a marca padrão, os valores são os de antes, exceto o matiz do `--brand-accent-foreground` (185 no claro e 180 no escuro passam a 184, o matiz do acento).
- O andamento (`--state-progress*`) se afasta da marca quando ela fica a menos de 30° dele (uma marca violeta, por exemplo), por CSS, também com a marca só em CSS. Com a marca padrão, segue em 287°.
- Novo: tokens `--link` (a tinta) e `--link-decoration` (o `--ring`), `--text-highlight` e `--text-highlight-foreground` (a tinta clara da marca), com as classes `text-link`, `decoration-link-decoration`, `bg-text-highlight` e `text-text-highlight-foreground`, nos dois temas.
- Novo: `checkThemeHues` e `ThemeHueCollision` em `@geminexus/reactify/foundations/theme-contrast`, a distância de matiz da marca até o erro (25°) e o andamento (30°). O `createKit`, o `updateConfig` e o `KitProvider` avisam em dev, uma vez por marca, quando a `brand` (hex, `rgb()` ou `oklch()`) fica perto do vermelho do erro.
- Novo: papéis `text-label` (rótulo em caixa alta: seção, grupo, carimbo, cabeçalho de coluna), `text-count` (selo de contagem, com `tabular-nums`) e `text-code` (mono, 14/22). `text-caption` segue para os apps; o kit não o usa mais. O `cn` conhece os três.
- Novo: família e caixa por papel, `--text-<papel>--font-family` e `--text-<papel>--text-transform` (`foundations/typography.css`, importado pelo `theme.css`). O `md:text-heading` e o `md:text-display` passam a levar a família de display.
- Novo: utilitário `link` (a tinta, sublinhado de 1px no `--link-decoration`, afastado 4px, 2px no hover). O `Button` `plain`, o link do `Markdown` e o da célula da `DataTable` o usam; o sublinhado deles passa ao `--link-decoration` (igual à marca no padrão), e o da célula passa de 2px a 4px de afastamento.
- Novo: `@geminexus/reactify/styles/base.css`, a camada base opcional: `h1`–`h3`, `p`, `small`, `code`, `kbd`, `samp`, `pre`, `mark` e o `a` sem classe nos papéis do tema. O `h1`–`h3`, o `p` e o `small` com um papel na classe (`text-title`, `md:text-heading`…) ficam de fora, e as peças do kit não mudam com ela (o título do `Dialog` e do `Card` seguem no papel, e o parágrafo do `Markdown` e do `QueryState` segue o tamanho da peça). Importe depois do `theme.css`; a ordem `tailwindcss`, `theme.css`, `base.css` é contrato. Sem o import, nada muda.
- `CONTRAST_PAIRS` ganha cinco pares: o link sobre fundo e cartão, o texto sobre o destaque e o texto teal sobre fundo e cartão.

Quebra:

- `kitThemeTokens` e `KitThemeValues` ganham os tokens obrigatórios `link`, `text-highlight`, `text-highlight-foreground` e `brand-accent-foreground`. Só quebra quem escreve um tema próprio do zero como `KitThemeValues`; quem parte de `kitThemeValues` (`{ ...kitThemeValues.light, … }`) já os traz. O `checkThemeContrast` confere também os cinco pares novos.
- Cabeçalho de coluna da `DataTable` (e do esqueleto da tabela) passa de 14px (`meta`, 600) a 13px (`label`, 600, 0.04em).
- O indicador do `Stepper` e o contador das `Tabs` passam de 14px/500 (`meta`) a 13px/600 (`count`), e o contador do item da navegação de 14px/400 (`meta`) a 13px/600 (`count`); o valor no anel do `Progress` passa a peso 600.
- O bloco de código (`pre` do `Markdown` e `CodeBlock`) passa de 14/22,75 (`meta` com `leading-relaxed`) a 14/22 (`code`), e o selo do painel de filtros perde o tracking de 0,04em (de `caption` a `count`).
- A inicial do item sem ícone no rail e na `BottomNav` passa a ser o primeiro grafema de letra do rótulo, em caixa alta no `locale` (antes, o primeiro caractere com `uppercase` do CSS, que partia emoji e ignorava o idioma).
- A família de `display`, `heading` e `code` não é token declarado no `:root`: o padrão (`--font-display`, `--font-mono`) é lido no próprio elemento, para o `--font-display` trocado num trecho chegar aos títulos. `var(--text-heading--font-family)` no CSS do app dá vazio enquanto o app não o declara; para trocar só um papel, declare o token dele.
