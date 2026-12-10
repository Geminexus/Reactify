# E7: tema e tipografia — design

Data: 2026-12-09. Estado: proposta para aprovação do dono.
Programa: [`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md),
entrega E7 (contrato K7, natureza H do apêndice).

## Objetivo

Fechar o tema em três frentes:

- **Cor:** todo token ligado à marca deriva dela, com AA provado por teste
  para qualquer marca, e a marca não se confunde com o erro nem com o
  andamento.
- **Tipografia:** os papéis ficam completos (rótulo em caixa alta, contagem,
  código), com família e caixa como token por papel, e as peças passam a usar
  o papel em vez de classe solta.
- **Texto do app:** uma camada base opcional estiliza `h1`–`h3`, `p`,
  `small`, `code` e `mark` pelo tema, sem componente de texto (direção do dono
  no relatório).

## Estado atual (medido em `4d3b816f`)

- **Entradas de cor:** `--brand` e `--brand-accent` em `:where(:root)`
  (`tokens.css:202-205`). O `createKit` escreve as duas no `<html>`
  (`kit-init.ts:128-129`). Já derivam da marca, por cor relativa: `--primary`,
  `--primary-foreground`, `--ring` e `--primary-outline`.
- **Literais que deviam seguir a marca:** `--accent` (`:235`, `:323`),
  `--sidebar-accent` (`:295`, `:366`) e `--brand-accent-foreground` (`:251`,
  `:333`, um teal fixo que ignora o `--brand-accent` do app).
- **Neutros tingidos de azul**, em matizes soltos de 240 a 262 e croma até
  0,07: claro em `:213-243`, escuro em `:307-329`, mais a sombra (260) e o
  `--chart-2` (255).
- **Colisão de matiz:**
  - o `--state-progress` (287) fica a 31,6° da marca padrão (255,42); com uma
    marca violeta (`#7c3aed`, ~293°), o andamento lê como ação;
  - o `--destructive` (40) e o `--state-danger` (32–40) colidem com uma marca
    vermelha ou laranja.
- **Link sem token:** o mesmo estilo foi copiado três vezes, com
  `underline-offset` diferente (`button.tsx:77` e
  `markdown-elements.tsx:189` com 4, `columns.tsx:259` com 2).
- **Papéis:** `caption`, `meta`, `body`, `ui`, `title`, `heading` e `display`.
  - **Caixa alta solta:** `chip.tsx:421`, `nav-list.tsx:175`,
    `command.tsx:118` (primitivo `legacy`) e `table-header.ts:9`, mais
    `table-parts.tsx:191`.
  - **Contagem em cinco formas:** `table-filters-panel.tsx:101` (caption),
    `nav-badge.tsx:73-75` (caption), `nav-list.tsx:637` (meta),
    `tabs.tsx:411` (meta) e `stepper-parts.tsx:73` (meta 500), mais
    `progress.tsx:239`, que desfaz o tracking do caption.
  - **Código sem papel:** `markdown-elements.tsx:142` e `:223`,
    `code-block.tsx:166`, e `questionnaire.tsx:176` (primitivo `legacy`).
- **Família de título:** só por `.text-heading, .text-display` na camada base
  (`tokens.css:415-418`). O `md:text-heading` não leva a família.
- **`cn`** conhece os sete papéis no grupo `font-size` (`utils.ts:18`).
- **Prova de AA:** o `contrast.test.ts` resolve o `tokens.css` com uma
  gramática pequena (cor relativa, `min`, `max`, `calc(K * x)` e um `clamp`
  fixo). Ele confere os `CONTRAST_PAIRS` nos dois temas com 12 marcas
  (`it.each`) e confere que o `kitThemeValues` é o que o CSS resolve. A marca
  varia, o acento não.
- **Texto do app:** não há estilo de `mark` nem estilos base de elemento.

## Escopo

1. Entradas e derivações de cor: neutros, `--accent`, `--sidebar-accent`,
   `--brand-accent-foreground`, token de link e destaque de texto.
2. Guarda de colisão de matiz: o andamento por CSS, o erro por aviso em dev.
3. Papéis novos (`label`, `count`, `code`), com família e caixa como token
   por papel, e o `cn` atualizado.
4. As peças do apêndice H passam a usar os papéis e o link.
5. Camada base opcional: `styles/base.css`.
6. Prova de AA nas derivações (teste em TS).

## Fora

- Script de tema sob CSP e escala por breakpoint: já entregues pela
  configuração do kit (`kitScript`, `kit-init.js`, `scale`).
- Fundo transparente do `AppShell`: o `className` pelo `KitDefaults` resolve.
- **Papel "cartaz"** (título em caixa alta e itálico): vira receita com o
  token do papel (`--text-display--text-transform: uppercase`). O itálico
  fica com a classe do app.
- Texto secundário (já é `text-meta text-muted-foreground`) e título de página
  com tamanho próprio (a camada base dá `display` ao `h1`).
- `font-style` como token; paletas além de marca, acento e neutro.
- Converter os primitivos `legacy` `command` e `questionnaire`: o papel entra
  pela peça que usa o `command` (`CommandPalette`); o `questionnaire` fica
  pendente da conversão.

## Desenho

### 1. Entradas de cor

| Token            | Padrão                                         | Quem troca                                           |
| ---------------- | ---------------------------------------------- | ---------------------------------------------------- |
| `--brand`        | `oklch(0.5965 0.1962 255.42)` (hoje)            | `createKit({ brand })` ou `:root` do app             |
| `--brand-accent` | `oklch(0.757 0.134 184)` (hoje)                 | `createKit({ brandAccent })` ou `:root` do app       |
| `--neutral`      | **novo**: o literal da marca padrão (ver abaixo) | `:root` do app (`--neutral: var(--brand)` tinge pela marca) |

Os três moram em `:where(:root)` (especificidade zero, o `:root` do app
vence) e fora de `.light` e `.dark`. Assim um `ThemeScope` herda as
entradas, e os blocos de tema derivam nele.

### 2. Derivações

Todas por cor relativa, nos blocos `:root, .light` e `.dark`. O alias se
repete no `.dark`, regra do arquivo. A marca padrão resolve aos valores de
hoje, ou a menos de 15° de matiz em croma até 0,02, o que não se vê. O
`kitThemeValues` é regravado com o que o CSS resolve, e o teste confere.

| Token                       | Claro                                                    | Escuro                                                  |
| --------------------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| neutros (ver lista)         | `oklch(from var(--neutral) L min(calc(K * c), C) calc(h + Δ))` | idem, com os L, C e Δ do escuro                   |
| `--accent`                  | `oklch(from var(--brand) 0.925 min(calc(K * c), 0.02) h)`  | `oklch(from var(--brand) 0.3 min(calc(K * c), 0.045) h)`  |
| `--sidebar-accent`          | `oklch(from var(--brand) 0.93 min(calc(K * c), 0.017) h)`  | `oklch(from var(--brand) 0.29 min(calc(K * c), 0.042) h)` |
| `--brand-accent-foreground` | `oklch(from var(--brand-accent) min(l, 0.5) min(c, 0.1) h)` | `oklch(from var(--brand-accent) max(l, 0.82) min(c, 0.12) h)` |
| `--link`                    | `var(--foreground)`                                      | `var(--foreground)`                                     |
| `--link-decoration`         | `var(--ring)`                                            | `var(--ring)`                                           |
| `--text-highlight`          | `oklch(from var(--brand) 0.92 min(c, 0.06) h)`           | `oklch(from var(--brand) 0.36 min(c, 0.08) h)`          |
| `--text-highlight-foreground` | `var(--foreground)`                                    | `var(--foreground)`                                     |

- **Neutros:** `--background`, `--foreground`, `--card`, `--secondary`,
  `--muted`, `--muted-foreground`, `--border`, `--input`, `--sidebar`,
  `--chart-2` e as sombras (`--shadow-color`, `--shadow-strong`).
  - Cada um guarda o L de hoje e o croma de hoje como teto (`C`). O fator
    `K = C / 0,1962` dá o croma exato de hoje com o neutro padrão, e uma
    entrada menos saturada dá um neutro mais cinza (`c` 0 dá cinza puro).
  - **Desvio de matiz `Δ`** (decidido na implementação, Task 702): o `h`
    puro mudaria o matiz de hoje com a entrada padrão (o `--foreground`
    claro, de croma 0,07, iria de 262 a 255,42). Cada neutro soma um desvio
    fixo, `Δ = matiz de hoje − 255,42` (de −15,42 a +6,58), e a entrada
    padrão resolve exatamente aos valores de hoje; outra entrada guarda a
    mesma diferença. Os Δ grandes (−15,42) só caem em croma até 0,012, e os
    do escuro (+2,58) até 0,045: com `--neutral: var(--brand)`, a diferença
    não se vê. O `--accent` e o `--sidebar-accent` usam a mesma forma, a
    partir da `--brand`.
  - O `--popover` claro segue branco puro; o `--skeleton` e os aliases
    (`--card-foreground`…) já derivam.
- **`--accent` e `--sidebar-accent`** (hover, item atual, item ativo da nav)
  seguem a **marca**, não o neutro: são o sinal de seleção, que acompanha a
  ação.
- **Link:** a cor do texto é a tinta, e o sublinhado é o `--ring`, a marca já
  ajustada para 3:1 sobre fundo, cartão e `muted`. A marca padrão não muda (o
  `--ring` é a própria marca). Uma marca clara, como o amarelo, ganha um
  sublinhado visível. Quem quer o link azul põe
  `--link: var(--primary-outline)`, que já passa AA sobre fundo e cartão.
- **`@theme inline`:** `--color-link`, `--color-link-decoration`,
  `--color-text-highlight` e `--color-text-highlight-foreground`.

### 3. Guarda de colisão de matiz

**Andamento, por CSS (automático).** Uma cor interna dá o matiz, e os tokens
de andamento leem dela:

```css
/* O matiz do andamento fica a 287° e, com a marca a menos de 30° disso,
   desce ou sobe até 30° da marca, do lado onde está o 287. */
--state-progress-base: oklch(
  from var(--brand) 0.5 0.1
    calc(h + clamp(-1, (287.5 - h) * 999, 1) * max(30, max(287 - h, h - 287)))
);
--state-progress: oklch(from var(--state-progress-base) 0.91 0.045 h);
/* …e o mesmo nos `-foreground`, `-solid` dos dois temas, com o L e o C de hoje. */
```

- Com a marca padrão, o matiz dá 287, igual a hoje.
- Uma marca violeta (293°) leva o andamento a 263°; uma de 270° o leva a 300°.
- O máximo é 317,5°, a 37,5° do rosa da informação (355°).
- Longe de 287 (vermelho, verde, rosa), o matiz não muda.
- Funciona também com a marca só em CSS. Não usa `abs()` nem `sign()`, só
  `min`, `max`, `clamp` e `calc`.

**Erro, por aviso em dev.** O vermelho é a convenção do erro, então não há
para onde mover o tijolo. A guarda avisa:

```ts
/** Matiz da marca perto de um token que não pode lembrar ação. */
export interface ThemeHueCollision {
  token: "destructive" | "state-progress";
  brandHue: number;
  tokenHue: number;
  distance: number;
}

/**
 * Confere a distância de matiz entre a marca e o erro (`destructive`, mínimo
 * de 25° com a marca saturada, croma ≥ 0,08) e o andamento (mínimo de 30°).
 * Lista vazia é tema sem colisão.
 *
 * @example
 * checkThemeHues({ ...kitThemeValues.light, brand: "#e11d48" }); // [{ token: "destructive", … }]
 */
export function checkThemeHues(
  values: Pick<KitThemeValues, "brand" | "destructive" | "state-progress">,
): ThemeHueCollision[];
```

- Mora em `foundations/theme-contrast.ts`, ao lado do `checkThemeContrast`,
  e é pública pelo mesmo subcaminho.
- O `validateKitConfig` (`kit-config.ts`) a chama em dev quando a `brand` do
  `createKit` ou do `updateConfig` vem em hex, `rgb()` ou `oklch()`. Fica um
  `toOklch` interno em `contrast.ts`. Em outra notação, não confere.
- **Aviso:** "createKit: a marca (#e11d48) tem o matiz a 24° do erro
  (tijolo): o botão principal pode ler como ação destrutiva. Escolha outra
  marca ou redefina `--destructive` e `--state-danger*` (ver Estilos ›
  Cor)." Sai uma vez, por `warnOnce`.
- **Limite:** a marca escrita só em CSS não gera aviso. A página de cor
  documenta o `checkThemeHues` para quem monta tema próprio.

### 4. Papéis tipográficos

Os papéis novos e os tokens por papel (os valores finais saem na maquete):

| Papel     | Tamanho / entrelinha | Peso | Tracking | Caixa                | Família              | Uso                                                        |
| --------- | -------------------- | ---- | -------- | -------------------- | -------------------- | ---------------------------------------------------------- |
| `label`   | 13 / 18px            | 600  | 0,04em   | `uppercase` (token)  | sans (token)          | rótulo de seção e de grupo, eyebrow, carimbo, cabeçalho de coluna |
| `count`   | 13 / 18px            | 600  | normal   | —                    | sans, `tabular-nums`  | o selo de contagem, em todo lugar                          |
| `code`    | 14 / 22px            | 400  | normal   | —                    | mono (token)          | bloco de código, identificador, chip de código             |
| `caption` | sem mudança          |      |          |                      |                      | mantido para os apps; o kit para de usar                   |

- **Tokens.** Cada papel tem os do Tailwind (`--text-R`, `--line-height`,
  `--font-weight`, `--letter-spacing`) em `@theme static`. O kit soma, por
  papel, dois tokens que o Tailwind não lê:
  - `--text-R--font-family`. A família de `display` e `heading`
    (`--font-display`) e a de `code` (`--font-mono`) não são declaradas no
    `@theme`: a regra as lê como fallback do `var()` no próprio elemento
    (`var(--text-heading--font-family, var(--font-display))`), para o
    `--font-display` trocado num contêiner chegar ao título (Task 704, fix);
  - `--text-R--text-transform`, declarado em `label` (`uppercase`).

  O app declara os outros quando quer: `--text-heading--text-transform:
  uppercase` para o título em cartaz, `--text-label--font-family:
  var(--font-mono)` para o eyebrow em mono.
- **Mecanismo:** `foundations/typography.css` (novo, importado pelo
  `theme.css` depois dos tokens), na camada `base`. Ele substitui a regra de
  `tokens.css:415-418`:

  ```css
  @layer base {
    :is([class~="text-label"], [class*=":text-label"]) {
      font-family: var(--text-label--font-family);
      text-transform: var(--text-label--text-transform);
      letter-spacing: var(--text-label--letter-spacing);
    }
    :is([class~="text-count"], [class*=":text-count"]) {
      font-variant-numeric: tabular-nums;
      /* … */
    }
    /* …um bloco por papel: `text-transform` e `letter-spacing` em todos;
       `font-family` só em display, heading, label e code. */
  }
  ```

  - **Token não declarado é inofensivo.** A declaração com `var()` vazio fica
    inválida no valor computado e vira `unset`, que nessas propriedades
    herda: nada muda.
  - **Utilitário vence.** `uppercase`, `normal-case` e `font-mono` estão na
    camada `utilities`.
  - **O papel vence o elemento.** O seletor de classe (0,1,0) ganha das
    regras de elemento `:where(h2)` da camada base opcional. O `h2` de um
    `Dialog`, com `text-title`, não herda a família nem a caixa do `h2` do
    app.
  - **Responsivo, com um limite.** `[class*=":text-R"]` pega o papel por
    breakpoint (`md:text-heading` leva a família, o que hoje falha). A família
    e a caixa valem então em toda largura.
  - **Fora da regra:** `font-weight` (o navegador dá negrito a `strong`, `b`
    e `th`, e o papel sem peso não pode apagar isso) e `font-family` dos
    papéis sem família própria (o `code` e o `kbd` do navegador são mono).
- **`cn`:** o grupo `font-size` passa a `["caption", "meta", "body", "ui",
  "title", "heading", "display", "label", "count", "code"]`.
  `cn("text-label", "text-ui")` fica com `text-ui`.
- **Link** como utilitário próprio, sem conflito com o Tailwind, que funciona
  com variantes:

  ```css
  @utility link {
    color: var(--link);
    text-decoration-line: underline;
    text-decoration-color: var(--link-decoration);
    text-decoration-thickness: 1px;
    text-underline-offset: var(--spacing);
    &:hover {
      text-decoration-thickness: 2px;
    }
  }
  ```

  Os três links do kit passam a `link`. O afastamento fica num valor só, o do
  texto corrido; o link da célula da tabela vai de 2 a 4px, o que se confere
  no `docs:shots`.

### 5. As peças usam os papéis (apêndice H)

| Onde                                                  | Hoje                                                        | Passa a                                               |
| ----------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| `chip.tsx:421` (carimbo)                              | `text-caption uppercase`                                    | `text-label`                                          |
| `nav-list.tsx:175` (rótulo de seção)                  | `text-caption uppercase`                                    | `text-label`                                          |
| `CommandPalette` (título de grupo)                    | no primitivo `legacy` `command.tsx:118`                      | `**:[[cmdk-group-heading]]:text-label` no `className` da peça; o primitivo fica |
| `table-header.ts:9` e `table-parts.tsx:191`           | `text-meta font-semibold tracking-wide uppercase` (14px)    | `text-label` (13px; maquete)                          |
| `table-filters-panel.tsx:101`, `nav-badge.tsx:73-75`, `nav-list.tsx:637`, `tabs.tsx:411`, `stepper-parts.tsx:73`, `progress.tsx:239` | caption, meta, meta 500, caption sem tracking | `text-count`; a cor e a forma de cada selo ficam    |
| `button.tsx:77` (`plain`), `markdown-elements.tsx:189`, `columns.tsx:259` | três cópias do link                                       | `link`                                                |
| `markdown-elements.tsx:142`, `code-block.tsx:166`     | `font-mono text-meta leading-relaxed`                       | `text-code`                                           |
| `markdown-elements.tsx:223` (código em linha)         | `font-mono text-[0.875em]`                                  | `text-code [font-size:0.875em]` (o `utils.test.ts` confere que o `cn` mantém os dois) |
| `questionnaire.tsx:176`                               | `font-mono text-[0.625rem]`                                 | fica (primitivo `legacy`)                             |

### 6. Camada base opcional (`styles/base.css`)

Arquivo novo, fora do `theme.css`. O app importa depois dele:

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@geminexus/reactify/styles/base.css"; /* opcional */
```

```css
@layer base {
  :where(h1) { /* papel display: tamanho, entrelinha, peso, tracking, família, caixa */ text-wrap: balance; }
  :where(h2) { /* papel heading */ text-wrap: balance; }
  :where(h3) { /* papel title */ text-wrap: balance; }
  :where(p) { /* papel body (sem cor, sem margem) */ text-wrap: pretty; }
  :where(small) { /* papel meta (sem cor) */ }
  :where(code, kbd, samp, pre) { font-family: var(--text-code--font-family, var(--font-mono)); }
  :where(:not(pre) > code) { font-size: 0.875em; background-color: var(--color-muted); border-radius: var(--radius-xs); padding: 0.0625em 0.25em; }
  :where(mark) { background-color: var(--color-text-highlight); color: var(--color-text-highlight-foreground); border-radius: var(--radius-xs); padding-inline: 0.125em; box-decoration-break: clone; }
  :where(a:not([class])) { /* o mesmo do `link`, mais o `focus-outline` por @apply */ }
}
```

- **Especificidade zero:** a classe do app e o papel de uma peça do kit
  vencem.
- **Limite:** o elemento com um papel sem peso (`h2.text-meta`) fica com o
  peso do elemento. Nenhuma peça do kit faz isso; a página de tipografia
  avisa.
- **Sem cor no `small` e no `p`:** a tinta apagada falha AA sobre o fundo de
  estado; quem quer o texto secundário põe `text-muted-foreground`.
- **`mark`:** o destaque é visual. O texto do TSDoc e da página diz para pôr
  em palavras o que importa ao leitor de tela. No modo de cores forçadas, o
  sistema troca o fundo do `mark`.
- **Pacote:** `./styles/*.css` já está no `exports`. O
  `exports.test.ts` ganha `styles/base.css` e `foundations/typography.css` na
  lista de CSS publicados.

### 7. Prova de AA (teste em TS)

A prova estende o `contrast.test.ts`, que já é a régua; não entra teste
paralelo.

- **Gramática:** a lista de regex vira um avaliador pequeno de expressão do
  canal: número, `l`, `c`, `h`, `y`, `+ - * /`, parênteses, `min`, `max` e
  `clamp`. O `resolveToken` passa a aceitar
  `{ brand, brandAccent, neutral }`.
- **Marcas e acentos:** o `it.each` atual (12 marcas) vira pares marca ×
  acento: cada marca com um de oito acentos (âmbar, rosa, verde, azul, roxo,
  vermelho, teal e amarelo), mais o neutro igual à marca em metade dos casos.
  Todo `CONTRAST_PAIRS` passa nos dois temas, menos o par da marca crua (como
  hoje).
- **Pares novos em `CONTRAST_PAIRS`** (área `surfaces`):
  - link sobre fundo e link sobre cartão (4,5);
  - destaque de texto (`text-highlight-foreground` sobre `text-highlight`,
    4,5);
  - texto teal sobre fundo e sobre cartão (4,5). Este sai do teste solto e
    vira par.
- **`kitThemeTokens`** ganha `link`, `text-highlight`,
  `text-highlight-foreground` e `brand-accent-foreground`. Tema próprio que
  parte de `kitThemeValues` já os traz.
- **Matiz:**
  - para cada marca da lista, o andamento resolvido fica a ≥ 29,9° da marca
    nos dois temas;
  - com a marca padrão, o andamento é 287;
  - `checkThemeHues` acusa `#e11d48` (erro) e não acusa a marca padrão.
- **Bloco das entradas:** o teste "marca em uma variável" passa a esperar
  `brand`, `brand-accent` e `neutral` no `:where(:root)`.
- **Outros testes:**
  - `kit-config.test.ts`: `createKit({ brand: "#e11d48" })` avisa uma vez, e
    `#087cf0` não avisa;
  - `utils.test.ts`: o `cn` troca `text-label` por `text-ui`.

## Comportamento

- **Claro e escuro:** toda derivação existe nos dois blocos, e o teste
  resolve os dois. O `ThemeScope` com outra `--brand` deriva na subárvore,
  porque os tokens ficam nos blocos de tema.
- **390, 820 e 1440:** os papéis estão em `rem × --kit-scale` e seguem a
  escala do celular. Nada muda de largura, exceto o cabeçalho de coluna (14
  para 13px), conferido na maquete.
- **Teclado e ARIA:** o CSS não muda papel nem foco. O link da camada base
  tem o foco do kit. O `mark` não é anunciado (documentado).
- **Cores forçadas:** o link continua sublinhado. O `mark` usa as cores do
  sistema.
- **Sem JS:** tudo é CSS, menos o aviso do `createKit`. A primeira pintura
  não muda.

## Itens que pedem maquete (o dono aprova antes)

1. **Neutros:** a marca padrão antes e depois (deve ficar igual). Laranja,
   verde e violeta com `--neutral` padrão e com `--neutral: var(--brand)`,
   nos dois temas. O ponto a ver é se a tinta e o fundo escuro tingidos ficam
   aceitáveis.
2. **`--accent` e `--sidebar-accent`** com as mesmas marcas: hover, item
   atual da `List` e item ativo da nav.
3. **Andamento** com a marca violeta: carimbo, `Progress`, `Stepper`.
4. **Cabeçalho de coluna** em `label` (13px) contra hoje (14px).
5. **Selo de contagem** unificado nos seis lugares.
6. **`code`** em bloco, em linha e num chip.
7. **`mark`** nos dois temas, sobre fundo e sobre cartão.
8. **Camada base:** uma página de texto com `h1`–`h3`, `p`, `small`, `code`,
   `mark` e link.

## Decisões em aberto (com recomendação)

1. **Os neutros seguem a marca?** **Recomendo** que não por padrão: entram
   pela entrada `--neutral`, com o padrão igual ao de hoje, e o app liga com
   `--neutral: var(--brand)`. Assim a tinta segue legível e neutra com
   qualquer marca, e nenhum app muda sem pedir. Só o `--accent` e o
   `--sidebar-accent` (seleção) seguem a marca sempre. A maquete mostra as
   duas opções.
2. **`neutral` no `createKit`.** **Recomendo** só CSS agora, como na
   configuração do kit ("paletas além de marca e acento seguem por CSS").
   Entra no `createKit` se o dono quiser.
3. **Guarda do andamento.** **Recomendo** o ajuste automático por CSS, em vez
   de só avisar: vale também com a marca em CSS.
4. **Guarda do erro.** **Recomendo** aviso em dev no `createKit` e no
   `updateConfig`, mais o `checkThemeHues` público. Não há derivação, porque
   o erro tem de seguir vermelho.
5. **`caption`.** **Recomendo** manter intacto (sem quebrar apps) e o kit
   parar de usar. A alternativa era virar alias de `label`, que põe em caixa
   alta o texto dos apps.
6. **Cabeçalho de coluna em `label`** (de 14 para 13px). **Recomendo** que
   sim, um papel só para o rótulo em caixa alta. A maquete confirma.
7. **Tokens novos obrigatórios em `kitThemeTokens`.** **Recomendo** que sim:
   só quebra o tema escrito do zero, e o changeset avisa.
8. **Cor do `mark`.** **Recomendo** a tinta clara da marca, não o amarelo de
   aviso: o pedido é o destaque na cor da casa, e o amarelo lê como pendência.
9. **`a:not([class])` na camada base.** **Recomendo** incluir: é onde o token
   de link chega ao texto do app.
10. **`small` sem cor na camada base.** **Recomendo** sem cor, por causa do AA
    sobre o fundo de estado.
11. **Sublinhado do link.** **Recomendo** o `--ring` (a marca ajustada a 3:1)
    em vez da marca crua: igual no padrão, visível com marca clara.

## Testes (rápidos; só onde há lógica)

- `foundations/contrast.test.ts`: a gramática, marca × acento × neutro, os
  pares novos, o matiz do andamento e `checkThemeHues` (seção 7).
- `lib/kit-config.test.ts`: o aviso de colisão com o erro.
- `lib/utils.test.ts`: os papéis novos no `cn`.
- `src/exports.test.ts`: os dois CSS novos na lista publicada.
- Sem e2e e sem story nova (não há peça nova). A conferência visual é a
  maquete, depois o `make docs:shots PAGES="/estilos/cor /estilos/tipografia
  /componentes/data-table /componentes/chip"` em 390, 820 e 1440, claro e
  escuro, antes e depois.

## Documentação (mínima)

- **`estilos/cor.mdx`:**
  - a entrada `--neutral` (com o exemplo `var(--brand)`), o link e o
    destaque;
  - a guarda de matiz e o `checkThemeHues`.

  Os pares novos aparecem sozinhos na tabela da página.
- **`estilos/tipografia.mdx`:**
  - os papéis `label`, `count` e `code`;
  - os tokens `--text-R--font-family` e `--text-R--text-transform`, com a
    receita do cartaz;
  - a camada base opcional e o limite do peso.
- **`recursos/tema.mdx`:** os tokens novos do tema próprio.
- **Guia do consumidor** (`packages/reactify/AGENTS.md`, seção de setup): o
  `import` opcional do `base.css` e os papéis novos, numa linha cada.
- **`DESIGN.md`:**
  - Colors: neutro, link, destaque e a guarda do andamento;
  - Typography: `label`, `count`, `code` e "caption: prefira label";
  - o frontmatter com os valores novos.

## Tasks (em ordem; arquivos disjuntos onde dá)

1. **Prova primeiro (vermelho).**
   - `foundations/contrast.test.ts`: a gramática, marca × acento × neutro, os
     pares novos, o matiz;
   - `foundations/contrast.ts`: `toOklch` interno, `kitThemeTokens`,
     `CONTRAST_PAIRS`;
   - `foundations/theme-contrast.ts`: `checkThemeHues`.

   Os testes das derivações ficam vermelhos.
2. **Derivações (verde)**, depois da 1.
   - `foundations/tokens.css`: as entradas, os neutros, o acento, o andamento,
     o link, o destaque e o `@theme inline`;
   - `foundations/theme-contrast.ts`: o `kitThemeValues` regravado.
3. **Aviso do erro**, depois da 1, paralela à 2.
   - `lib/kit-config.ts`;
   - `lib/kit-config.test.ts`.
4. **Papéis**, depois da 2 (o mesmo `tokens.css`).
   - `foundations/tokens.css`: os tokens dos papéis, sem a regra antiga de
     família;
   - `foundations/typography.css` (novo, com o `link`);
   - `styles/theme.css` (o import);
   - `lib/utils.ts` e `lib/utils.test.ts`;
   - `src/exports.test.ts`.
5. **As peças usam os papéis**, depois da 4, em três grupos paralelos:
   - **5a:** `chip.tsx`, `nav-list.tsx`, `nav-badge.tsx`,
     `command-palette.tsx`, `tabs.tsx` e `stepper-parts.tsx`;
   - **5b:** `lib/table-header.ts`, `data-table/table-parts.tsx`,
     `table-filters-panel.tsx`, `data-table/columns.tsx` e `progress.tsx`;
   - **5c:** `button.tsx`, `markdown-elements.tsx` e `code-block.tsx`.
6. **Camada base**, depois da 4 (o mesmo `exports.test.ts`).
   - `styles/base.css`;
   - `src/exports.test.ts`.
7. **Fecho.**
   - `estilos/cor.mdx`, `estilos/tipografia.mdx` e `recursos/tema.mdx`;
   - o guia do consumidor e o `DESIGN.md`;
   - o changeset.

Cada task roda o `make check:fast PATHS=…` dos arquivos dela. A E7 entra
depois da E6, que também mexe em `chip.tsx`.

## Changeset previsto

Um `minor` de `@geminexus/reactify`, sem release própria (sai no lote):

- **Tema:**
  - entrada `--neutral` (os neutros saem dela; o padrão é o de hoje);
  - `--accent`, `--sidebar-accent` e `--brand-accent-foreground` passam a
    derivar da marca e do acento;
  - tokens novos `--link`, `--link-decoration`, `--text-highlight` e
    `--text-highlight-foreground`;
  - o andamento se afasta da marca quando ela fica a menos de 30° dele;
  - o `createKit` avisa em dev quando a marca lembra o erro;
  - `checkThemeHues` novo.
- **Tema próprio:** `kitThemeTokens` ganha `link`, `text-highlight`,
  `text-highlight-foreground` e `brand-accent-foreground`. Copie de
  `kitThemeValues`.
- **Tipografia:**
  - papéis `label`, `count` e `code`;
  - `--text-*--font-family` e `--text-*--text-transform` por papel;
  - o `md:text-heading` passa a levar a família de display;
  - utilitário `link`.
- **Mudança visual:** o cabeçalho de coluna da tabela passa a 13px; os selos
  de contagem ficam com um papel só; o link da célula passa ao afastamento de
  4px.
- **Novo:** `styles/base.css` (opcional).

## Critérios de aceite

- Com qualquer marca e acento da lista, todo par de `CONTRAST_PAIRS` passa AA
  nos dois temas (teste).
- Com a marca padrão, os temas resolvem aos valores de hoje: o
  `kitThemeValues` muda só nos matizes dos neutros, conferido na maquete.
- Com a marca violeta, o andamento fica a 30° dela; com a vermelha, o
  `createKit` avisa.
- O app troca o acento e o texto em teal acompanha, sem redefinir
  `--brand-accent-foreground`.
- Nenhuma peça do kit usa `uppercase`, `font-mono` ou o estilo de link solto
  da tabela da seção 5, menos o primitivo `legacy` `questionnaire`.
- Com o `base.css`, um `<h1>`, `<p>`, `<code>` e `<mark>` sem classe saem no
  papel do tema, e as peças do kit não mudam.
- AA nos dois temas e nada cortado em 390, 820 e 1440 (`make docs:shots`).
