# E1. CSP e bugs pontuais — design

Data: 2026-12-09. Base: `@geminexus/reactify` 0.2.0 (`4d3b816f`). Programa:
[`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md)
(seção E1, contrato K5 e apêndice F). Caminhos relativos a
`packages/reactify/src/`, salvo quando indicado.

## Objetivo

Fazer o kit rodar sob CSP estrita (`script-src 'self'`, `style-src 'self'`)
sem contorno do app e corrigir oito bugs e dois textos que o app Lista
apontou. A entrega é pequena e rápida, e cada correção de bug traz o teste
que falha antes dela.

## Escopo

- **K5:**
  - a folha do sonner no CSS publicado;
  - `nonce` no `KitProvider`, repassado ao `CSPProvider` do Base UI e ao
    `KitScript`;
  - a regra do SSR no guia do consumidor;
  - a guarda do `theme.css` do `dist`.
- **Bugs:** `CodeBlock`, `aria-live` (dois lugares), plural das mensagens,
  `scrollIntoView` das `Tabs`, `markdownStates`, densidade do `Skeleton`,
  contagem da nav e `mainRef` com `scroll="document"`.
- **Texto:** o JSDoc do `KitProvider` sobre o `KitScript` e o TSDoc do
  `Button` sobre o `render`.

## Fora de escopo

- O fallback das variáveis do kit em `style=""` no SSR (`split-layout.tsx`,
  `progress.tsx`, `button.tsx`, `alert.tsx`). A E1 só documenta a regra.
- O mecanismo público de plural e o `useAnnounce` (K8, E8). As correções
  daqui usam o padrão atual do catálogo e migram na E8.
- O hook público do rolador e dos insets da casca (K6, E3).
- O teto da contagem no `KitDefaults` (K4, E8).
- Parte para a caixa de borda da tabela do `Markdown` e `States` completos
  (E3b).
- Migrar o `Stepper` e o `ButtonToggle` para o helper de revelar item (E8).
- A densidade do esqueleto da `List` (`list.tsx:365-370`, pendência 1, E8).
- e2e e página de prova sob CSP. A conferência manual, num build do
  playground com a CSP no `<meta>`, fica com quem revisa.

## 1. CSP estrita (K5)

### 1a. Folha do sonner no build

- **Causa.**
  - O sonner 2.0.8 injeta o próprio CSS no import:
    `__insertCSS` (`node_modules/sonner/dist/index.mjs:2-9`), chamado no
    topo do módulo (`:457`).
  - A função cria um `<style>` sem `nonce` no `<head>`. Ela roda em todo
    import (o `toast` também) sempre que há `document`.
  - Sob `style-src 'self'`, ou só com `nonce`, o navegador barra as regras:
    o Toaster perde posição, pilha e animação.
- **O que a injeção causa sob CSP (conferido).**
  - Nenhuma exceção: anexar um `<style>` nunca lança.
  - O navegador descarta as regras e registra um erro no console
    ("Refused to apply inline style…").
  - Ele dispara o `securitypolicyviolation` e, com `report-to` ou
    `report-uri`, envia um relatório.
  - Com a folha no build, sobram um erro de console e um relatório por
    carga de página, sem efeito na tela.
- **Evitar a injeção (conferido).**
  - O sonner não tem opção para isso.
  - As saídas são:
    - uma cópia vendorizada sem a chamada;
    - um plugin no bundler do app;
    - o hash do texto na CSP (`'sha256-…'`), que muda a cada versão do
      sonner.
  - Ver D2.
- **Correção.**
  - `@import "sonner/dist/styles.css";` em `styles/theme.css`, depois do
    `shadcn/tailwind.css`.
  - O `scripts/build-css.mjs` já embute o arquivo: o `exports` do sonner
    tem `./dist/styles.css` como alvo `.css` em string, e a folha não tem
    `@import` próprio. Atualize o comentário do script, que lista os pacotes
    embutidos.
  - A folha fica **sem layer**, como a injetada hoje: os `!` do
    `primitives/sonner.tsx` continuam vencendo.
  - Sem CSP, as duas cópias valem e são iguais: nada muda na tela.
  - Sob CSP, a cópia do build entra no bundle do app antes das regras dele.
    O CSS sem layer do app passa a vencer o do sonner no empate, o que é
    melhor do que hoje.
  - O site e a bancada importam o `src/styles/theme.css` por caminho
    relativo. O Tailwind resolve `sonner/dist/styles.css` como já resolve o
    `shadcn/tailwind.css`.
  - Custo: cerca de 17 KB de CSS sem minificar no bundle do app.
- **Arquivos:** `styles/theme.css`, `../scripts/build-css.mjs`.
- **Teste:** a guarda 1d.

### 1b. `nonce` e os `<style>` do Base UI

- **Causa.**
  - O Base UI desenha um `<style>` (`.base-ui-disable-scrollbar`,
    `@base-ui/react/utils/styles.mjs:3-13`) no `ScrollAreaRoot` e no
    `SelectPopup`.
  - Ele também desenha um `<script>` inline (`internals/PrehydrationScript.mjs`)
    no `Tabs.Indicator` e no `Slider.Thumb` com `renderBeforeHydration`. O
    kit não liga isso, mas os primitivos permitem.
  - Os dois leem `nonce` e `disableStyleElements` do `CSPProvider`
    (`@base-ui/react/csp-provider`), que o kit não monta.
  - Com `disableStyleElements`, a classe continua aplicada
    (`ScrollAreaViewport.mjs:279`, `SelectList.mjs:43`,
    `SelectPopup.mjs:343`): basta a regra estar no build.
- **Correção.**
  - `KitProviderProps.nonce?: string`, com TSDoc: o `nonce` da requisição,
    para os scripts do Base UI e o `KitScript` de dentro.
    - O provider da raiz monta `<CSPProvider nonce={nonce}
      disableStyleElements>` em volta do conteúdo.
    - O aninhado herda, como `theme` e `toaster` (D4).
    - O `nonce` não entra no `createKit`: é por requisição, como o
      `currentPath`.
  - A regra `.base-ui-disable-scrollbar { scrollbar-width: none }`, mais
    `::-webkit-scrollbar { display: none }`, entra no `styles/theme.css`
    (D1).
  - Contexto interno novo em `lib/csp-context.ts` (`KitNonceContext`), lido
    pelo `KitScript` (`lib/theme.tsx:244`).
    - O `nonce` próprio do `KitScript` vence o do provider.
    - O módulo é separado para não criar ciclo: o `kit-provider` já importa
      o `theme`.
  - O contexto CSP do Base UI não é público, então o kit não lê um
    `CSPProvider` montado por fora e o substitui. O guia diz para passar o
    `nonce` ao `KitProvider`.
- **Arquivos:** `lib/kit-provider.tsx`, `lib/theme.tsx`,
  `lib/csp-context.ts` (novo), `lib/kit-provider.test.tsx`,
  `lib/kit-script.test.tsx`.
- **Testes:**
  - `kit-provider.test.tsx`: sob o `KitProvider`, o `ScrollArea` do kit não
    injeta `<style href="base-ui-disable-scrollbar">` e a viewport dele leva
    a classe `base-ui-disable-scrollbar`.
    - Falha antes: o `<style>` existe.
    - Também pega o Base UI renomear a classe que o `theme.css` esconde.
  - `kit-script.test.tsx`: o `KitScript` dentro de
    `<KitProvider nonce="n1">` sai com `nonce="n1"`, e o `nonce` próprio
    vence. Falha antes: a prop não existe.

### 1c. A regra do SSR e o texto do guia

- **Causa.**
  - Renderizado no cliente, o React aplica `style` pelo CSSOM, que a CSP
    não barra.
  - No HTML do servidor (SSR ou pré-render), o `style="…"` cai no
    `style-src-attr`, que herda o `style-src`. O navegador descarta as
    regras e a hidratação não as reaplica: o React só reescreve a
    propriedade que muda.
  - Resultado:
    - inputs escondidos do Base UI aparecem;
    - as variáveis do `SplitLayout`, do `Progress`, do `Button` e do
      `Alert`, e as cores do realce de código, faltam até a próxima troca.
- **Conferido no resto.**
  - O realce usa o motor de regex em JS do shiki
    (`lib/highlighter.tsx:71-79`): não precisa de `wasm-unsafe-eval`.
  - O `motion` só injeta `<style>` no `AnimatePresence mode="popLayout"`,
    que o kit não usa.
  - Nenhuma outra dependência injeta estilo nem usa `new Function`.
  - O Zod 4 testa `new Function` uma vez (`zod/v4/core/util.js:218`): cai
    no modo sem eval, mas gera um relatório de violação.
- **Correção.** Texto novo na seção "Primeira pintura e CSP" do
  `../AGENTS.md`, manual, acima do bloco gerado:

  > **CSP estrita.** O kit roda com `script-src 'self'` e
  > `style-src 'self'`.
  >
  > - O CSS de terceiros (sonner e Base UI) já vem no `theme.css`. O sonner
  >   ainda tenta injetar um `<style>` ao carregar. A CSP o barra com um
  >   erro no console (e um relatório, se houver `report-to`), sem efeito na
  >   tela.
  > - Passe o `nonce` da requisição ao provider (`<KitProvider
  >   nonce={nonce}>`): ele chega aos scripts do Base UI e ao `KitScript`
  >   de dentro do provider. Não monte um `CSPProvider` do Base UI por fora:
  >   o do kit o substitui. O `nonce` dos scripts do próprio React vai no
  >   `renderToReadableStream` do app.
  > - SPA (render só no cliente): nada mais.
  > - SSR ou pré-render: o HTML traz `style="…"` (inputs escondidos do Base
  >   UI, variáveis do kit, cores do realce), que a hidratação não reaplica.
  >   Libere só os atributos: `style-src-attr 'unsafe-inline'`. `<style>` e
  >   scripts seguem barrados.
  > - Zod sem `unsafe-eval`: `z.config({ jitless: true })` no bootstrap
  >   evita o teste de `new Function` que gera o relatório.
  >
  > ```
  > Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…';
  >   style-src 'self'; style-src-attr 'unsafe-inline'
  > ```

  A página `recursos/configuracao.mdx` do site fica para a E9.
- **Arquivos:** `../AGENTS.md` (na T10).
- **Teste:** sem teste, porque é texto.

### 1d. Guarda do `theme.css`

- **Correção.** No teste "os CSS públicos existem e não importam shadcn nem
  tw-animate-css" (`exports.test.ts:406-425`), o `styles/theme.css` do
  `dist`:
  - não contém `@import "sonner`;
  - contém `[data-sonner-toaster]`;
  - contém `.base-ui-disable-scrollbar`.

  O nome do teste passa a citar o sonner.
- **Arquivos:** `exports.test.ts`.
- **Teste:** é a própria guarda (`make test:exports`, que faz o build).

## 2. Bugs

### 2.1. `CodeBlock` troca o `data-slot` da raiz

- **Causa.**
  - `components/content/code-block/code-block.tsx:101` passa
    `data-slot="kit-code-block"` ao primitivo.
  - O primitivo espalha as props depois do próprio `data-slot="code-block"`
    (`primitives/code-block.tsx:39-46`), e o valor é trocado.
  - As ações só flutuam como filhas diretas de `[data-slot=code-block]`
    (`[[data-slot=code-block]>&]:absolute …`, `primitives/code-block.tsx:76-84`).
  - Sem título nem linguagem (`code-block.tsx:102-121`), as ações ocupam
    uma linha acima do código, sempre à vista. Deviam flutuar no canto e
    aparecer no hover e no foco.
- **Correção.**
  - Tirar a prop: a raiz fica `code-block`.
  - Trocar as consultas a `kit-code-block`:
    - `code-block.test.tsx:137` e `markdown.test.tsx:615` passam a usar
      `[data-slot=code-block]`;
    - o `play` da story `Tema` (`code-block.stories.tsx:148`) passa a
      `getAllByRole("group", { name: "fatura.json" })`.
- **Arquivos:** `code-block.tsx`, `code-block.test.tsx`, `markdown.test.tsx`,
  `apps/storybook/stories/content/code-block.stories.tsx`.
- **Teste:** `play` na story que já existe, `SemLinguagem` (D11).
  - O topo do botão "Copiar código" fica dentro do retângulo do código
    (`role="group"`, "Código").
  - Falha antes: o botão fica acima.
  - Rodar com `make storybook:tools ARGS="test run --changed"`.

### 2.2. `aria-live` montado junto com o texto

**a) `DataTable`, "Atualizando".**

- **Causa.**
  - `components/data/data-table/table-view.tsx:272-276` monta
    `<span role="status">` só quando `refreshing` é verdadeiro. A região
    nasce com o texto.
  - O leitor de tela só anuncia mudança em região que já existia. O
    `QueryState` faz o certo (`query-state.tsx:374-378`).
- **Correção:** a região fica sempre montada; só o texto depende de
  `refreshing`.
- **Arquivos:** `table-view.tsx`, `data-table.test.tsx`.
- **Teste:** com `isFetching: false`, guardar os `getAllByRole("status")`.
  Depois do rerender com `isFetching: true`, um deles tem "Atualizando".
  Falha antes: o nó não existia.

**b) `Button`, sucesso.**

- **Causa.**
  - Com `success` definido desde a montagem, a região já nasce vazia
    (`button.tsx:454-459`, `button-parts.tsx:358-364`), como o TSDoc pede
    (`button.tsx:223-232`).
  - Ela só nasce com texto quando `success` passa de `undefined` a `true`.
    É o uso que o TSDoc proíbe (a largura também salta), mas ele falha em
    silêncio.
- **Correção (regra 5):** `warnOnce` em dev quando `success` passa de
  `undefined` a definido depois da montagem (D5). Mensagem: "Button:
  `success` passou de undefined a definido; passe `success={false}` desde a
  montagem para o leitor de tela anunciar e a largura não saltar."
  - Montar já com `true` segue sem anúncio: o sucesso veio antes do botão
    existir.
  - O `useAnnounce` da E8 substitui as duas regiões.
- **Arquivos:** `components/actions/button/button.tsx`, `button.test.tsx`.
- **Teste:** rerender de `<Button>` para `<Button success>` chama o
  `console.error` com a mensagem. Falha antes.

### 2.3. Mensagens sem plural

- **Causa.**
  - Plural fixo nos dois catálogos:
    - `lib/messages.ts:397-402` (`minLength`, `minItems`, `maxLength`,
      `maxItems`), `:434` (`searchTooShort`) e `:438` (`counterOver`);
    - `lib/messages/en-US.ts:64-71`, `:101` e `:105`.
  - Resultado: "Use no máximo 1 caracteres.", "Escolha no máximo 1 opções.",
    "Digite ao menos 1 letras para buscar.".
  - Os cinco primeiros recebem o número já formatado, como `string`
    (`lib/error-map.ts:63-78`, `autocomplete-field.tsx:641`): o catálogo
    não tem como escolher a forma.
  - `maxLength(1)` e `maxItems(1)` saem do `z.string().max(1)`;
    `searchTooShort(1)` sai do `minQueryLength={1}`. O `minLength(1)` e o
    `minItems(1)` não saem do mapa de erros, porque o `<= 1` vira `required`
    e `chooseAtLeastOne`, mas o tipo os aceita.
- **Correção.**
  - As cinco assinaturas ganham a contagem crua como segundo argumento:
    `minLength: (min: string, count: number) => string`, e o mesmo em
    `minItems`, `maxLength`, `maxItems` e `searchTooShort` (D6).
  - O `counterOver(max: number)` já recebe o número.
  - Os dois catálogos escolhem com `count === 1`, como `selectedCount` e
    `moreErrors` já fazem:
    - pt-BR: "1 caractere", "1 opção", "1 letra";
    - en-US: "1 character", "1 option".
  - Os chamadores passam o número.
  - A troca de mensagem do app com `(min) => …` continua compilando.
- **Arquivos:** `lib/messages.ts`, `lib/messages/en-US.ts`, `lib/error-map.ts`,
  `components/form/fields/autocomplete-field.tsx`, `lib/error-map.test.ts`,
  `lib/messages/en-US.test.tsx`.
- **Testes:** falham antes.
  - `error-map.test.ts`: `z.string().max(1)` dá "Use no máximo 1
    caractere." e `z.array(z.string()).max(1)` dá "Escolha no máximo 1
    opção.".
  - `en-US.test.tsx`: `searchTooShort("1", 1)` dá "Type at least 1
    character to search." e `counterOver(1)` dá "Over the limit of 1
    character".

### 2.4. `Tabs` com `scrollIntoView`

- **Causa.**
  - `components/navigation/tabs/tabs.tsx:227-237` chama
    `scrollIntoView({ inline: "nearest", block: "nearest" })`, que rola todo
    ancestral rolável, inclusive a página ou o `main` da casca.
  - Com a faixa em parte fora da vista (sob a `AppBar` presa ou o cabeçalho
    preso da `Page`), o `block: "nearest"` encosta a aba na borda da tela,
    embaixo da `AppBar`.
  - Pelo mesmo motivo, a aba ativa não é revelada na montagem
    (comentário em `:227-229`).
  - O `Stepper` (`stepper.tsx:263-280`) e o `ButtonToggle`
    (`button-toggle.tsx:174-186`) já resolveram isso: rolam só a faixa, por
    `scrollBy` medido com `getBoundingClientRect`.
- **Correção.**
  - Helper interno `revealInline(scroller, target)` em
    `hooks/use-overflow-edges.ts`, ao lado do `overflowsInline`.
    - Com estouro, rola o mínimo para o alvo sair da ponta esmaecida.
    - A margem vem do `scroll-padding-inline-start`/`-end` computado da
      faixa. A lista já tem `scroll-px-6`, que segue o `--kit-scale`. Sem
      valor, a margem é 0.
  - As `Tabs` o chamam na montagem e a cada troca do `activeValue`.
  - A lista vertical não estoura na horizontal: nada acontece.
  - O `Stepper` e o `ButtonToggle` migram na E8 (D7).
- **Arquivos:** `tabs.tsx`, `tabs.test.tsx`, `hooks/use-overflow-edges.ts`.
- **Teste:** o teste de `tabs.test.tsx:106-118`, que afirma o bug, é
  substituído. Falha antes, porque o `scrollIntoView` é chamado.
  - A lista estoura (medidas falsas, como `stepper.test.tsx`).
  - Clicar numa aba escondida chama `scrollBy` na lista com o deslocamento
    esperado e nunca o `scrollIntoView`.
  - Montar com `defaultValue` numa aba escondida também.

### 2.5. `markdownStates` aponta a parte errada

- **Causa.**
  - `components/content/markdown/markdown.tsx:55-70` põe `data-scroll-start`
    e `data-scroll-end` na parte `table`.
  - Mas o `classNames.table` vai na `<table>`, e os atributos ficam na
    moldura que rola (`ScrollFrame`, `markdown-elements.tsx:393-412`), que
    não tem parte.
  - O app não estiliza o estado pelo caminho oficial.
- **Correção.**
  - Parte nova `tableFrame` em `markdownParts`: o elemento que rola, o mesmo
    que leva os `data-scroll-*` e o `role="region"`.
  - O `classNames.tableFrame` vai nele, e o `markdownStates` aponta
    `tableFrame`.
  - Os slots do Markdown são por elemento do texto, e a moldura é do kit:
    `tableFrame` fica sem slot. O slot `table` já embrulha moldura e tabela
    pelo `renderDefault`.
  - O teste de paridade (`markdown.test.tsx:630-640`) passa a dizer "as
    variáveis dos slots têm as chaves das partes, menos `tableFrame`" (D8).
  - O TSDoc do `classNames` (`markdown.tsx:131-136`) cita a parte nova.
  - A caixa de borda de fora (`markdown-elements.tsx:400`) fica sem parte
    até a E3b.
- **Arquivos:** `markdown.tsx`, `markdown-elements.tsx`, `markdown.test.tsx`.
- **Teste:** tabela larga com medidas falsas (`scrollWidth` maior que
  `clientWidth`): o elemento com `data-scroll-end` leva a classe do
  `classNames.tableFrame`. Falha antes: a parte não existe.

### 2.6. `Skeleton` `list` e `card` fixam a densidade

- **Causa.**
  - `components/feedback/skeleton/skeleton.tsx:227` e `:244` passam
    `density ?? "default"` às formas.
  - `:403` fixa `density="default"` nos cartões da tabela estreita.
  - Sem prop nem padrão, ignoram a subárvore (`data-density`,
    `data-kit-density`). O preset `table` e as peças da 0.2.0 a seguem:
    `densityClass(undefined)` herda (`foundations/vocabulary.ts:390-396`).
- **Correção.**
  - Passar `density` como veio: `undefined` herda. `ListShape` e
    `CardShape` aceitam `KitDensity | undefined`.
  - `:403` passa a `density` da tabela.
  - Atualizar o TSDoc (`skeleton.tsx:131-134`, `vocabulary.ts:90-94`) e a
    linha do guia (na T10).
- **Arquivos:** `skeleton.tsx`, `skeleton.test.tsx`, `foundations/vocabulary.ts`.
- **Teste:** `it.each(["list", "card"])` no molde de
  `skeleton.test.tsx:147-156`: sem `density`, dentro de
  `data-density="compact"`, a linha ou o bloco lê a variável da subárvore.
  Falha antes.

### 2.7. Contagem da nav sem `formatCount` nem teto

- **Causa.**
  - `components/shell/nav/nav-list.tsx:633-641` (`Count`, usado em `:557`,
    `:618` e `:627`) e `nav-badge.tsx:54-84` (`NavIconBadge`) imprimem o
    número cru: "1284", sem milhar.
  - Sem teto, a pílula alarga no rail, na `BottomNav` (selo absoluto
    `min-w-5`) e na lista aberta.
  - O nome acessível já sai formatado (`navItemWithCount`,
    `messages.ts:564-565`).
- **Correção.**
  - Em `nav-badge.tsx`, `badgeText(count, formatCount)`: até 99, o
    `formatCount(count)`; acima, `${formatCount(99)}+`.
  - `Count` e `NavIconBadge` usam o `useFormat().formatCount`, que segue o
    `locale` do provider.
  - O nome acessível mantém o número exato.
  - Teto em constante interna, `NAV_BADGE_MAX = 99` (D9).
- **Arquivos:** `nav-badge.tsx`, `nav-list.tsx`, `nav-list.test.tsx`.
- **Teste:** falha antes.
  - Item com `badge: 1284` mostra "99+" e tem o nome "…, 1.284 pendentes".
  - `badge: 42` mostra "42".

### 2.8. `useAppShell().mainRef` com `scroll="document"`

- **Causa.**
  - O `mainRef` (`components/shell/app-shell/app-shell-context.ts:64-68`)
    é o `<main>`, e o TSDoc diz "para o app rolar a página".
  - Com `scroll="document"` abaixo do `mobileBreakpoint`
    (`app-shell.tsx:248`), quem rola é o documento. O
    `mainRef.current.scrollTo` não faz nada, e ouvir `scroll` no `main`
    nunca dispara.
  - O app não tem como saber o modo. Há só o `data-scroll` na raiz
    (`app-shell.tsx:327`), que não está em `States`.
- **Correção.**
  - `AppShellState.scroll: AppShellScroll`: o modo em vigor, com o mesmo
    valor do `data-scroll`. É `"document"` só no celular com
    `scroll="document"`; senão, `"main"`.
  - TSDoc do `mainRef`: sempre o `<main>`, para medir. Para rolar ou
    observar com `scroll === "document"`, use a janela (`window.scrollTo`,
    `IntersectionObserver` com `root: null`).
  - O hook público do rolador e dos insets (K6) é da E3 e se apoia neste
    campo (D10).
- **Arquivos:** `app-shell-context.ts`, `app-shell.tsx`, `app-shell.test.tsx`.
- **Teste:** no molde de `app-shell.test.tsx:440-454`,
  `useAppShell().scroll` é `"document"` no celular com `scroll="document"`
  e `"main"` no desktop. Falha antes: o campo não existe.

## 3. Texto

### 3.1. JSDoc do `KitProvider` sobre o `KitScript`

- **Causa.**
  - `lib/kit-provider.tsx:312-318` ensina o `themeScript()` e diz que o
    `KitScript` "chega em seguida".
  - O `KitScript` já existe (`lib/theme.tsx:244`).
- **Correção:** "Para a primeira pintura sair no tema, no tamanho, na
  densidade e na marca certos, ponha o `KitScript` (de `lib/theme`), com a
  mesma config, no `<head>`. Sob CSP, use o `nonce` ou o arquivo
  `kit-init.js`. O `themeScript()` segue valendo, só para o tema."
- **Arquivos:** `lib/kit-provider.tsx` (na T2).
- **Teste:** sem teste, porque é texto.

### 3.2. TSDoc do `Button` que induz ao `render`

- **Causa.**
  - `components/actions/button/button.tsx:293-295` apresenta o `render` como
    o jeito de fazer um `<a>` de navegação.
  - A regra do kit é `href` (regra 3): passa pelo `linkRenderer`, vira link
    só habilitado e trata o Espaço (`:400-405`).
- **Correção:** "Para navegar, use `href`: o botão vira o link do app
  (`linkRenderer`) e volta a `<button>` quando desabilitado ou carregando.
  `render` troca o elemento em casos fora disso (passe
  `nativeButton={false}` quando não for `<button>`); com `href` e `render`,
  vale o `render`."
- **Arquivos:** `button.tsx` (na T4).
- **Teste:** sem teste, porque é texto.

## Decisões em aberto

- **D1. `<style>` do Base UI.**
  - A: o kit liga o `disableStyleElements` e leva a regra no `theme.css`.
  - B: só repassa o `nonce`.
  - **Recomendo A.** Funciona sem `nonce`, que é o caso da SPA estática, e
    segue o "CSS de terceiros vai no build".
  - Risco: o nome da classe é interno ao Base UI. O teste da 1b o vigia.
- **D2. Injeção do sonner.**
  - A: aceitar o erro de console e documentar.
  - B: vendorizar o sonner sem a chamada.
  - C: publicar o hash do texto.
  - **Recomendo A.** B quebra a instância compartilhada que o `Toaster`
    primitivo promete ao app que usa o `toast` do próprio sonner. C muda a
    cada versão.
- **D3. Faixa de versão do sonner.**
  - A: manter `^2.0.8`.
  - B: fixar a versão exata, para a folha embutida casar com o JS.
  - **Recomendo A.** Fixar pode duplicar o sonner no app que também o usa.
    A folha da linha 2.x é estável, e a guarda confere a presença.
- **D4. Alcance do `nonce`.**
  - **Recomendo** que valha só no provider da raiz e que o aninhado herde,
    como `theme` e `toaster`.
  - No `KitScript`, a prop própria vence a do contexto.
- **D5. Anúncio do `Button`.**
  - A: aviso em dev na passagem de `undefined` a definido.
  - B: região sempre montada em todo `Button`.
  - C: texto adiado um tique.
  - **Recomendo A.** B põe uma região viva em cada botão da tela. C fica a
    cargo do `useAnnounce` da E8.
- **D6. Assinatura das mensagens com contagem.**
  - A: segundo argumento `count: number`.
  - B: trocar o argumento para `number` e formatar no catálogo.
  - **Recomendo A.** Mantém a formatação pelo `locale` do provider no mapa
    de erros e não quebra as trocas de mensagem do app.
- **D7. Helper de revelar o item.**
  - A: `revealInline` no `hooks/`, usado agora só pelas `Tabs`; `Stepper` e
    `ButtonToggle` migram na E8.
  - B: migrar os três agora.
  - **Recomendo A.** O `ButtonToggle` hoje ignora a ponta esmaecida, e
    migrá-lo muda o comportamento e os testes dele. Isso é da E8 ("um
    sistema só de esmaecimento").
  - Revelar na montagem: **recomendo sim**, agora que só a faixa rola.
- **D8. Parte da moldura do `Markdown`.**
  - A: `tableFrame` no elemento que rola, sem slot.
  - B: `tableFrame` com slot próprio.
  - C: repetir os atributos na `<table>`.
  - **Recomendo A.** Não move DOM, e o slot `table` já embrulha a moldura.
    C deixa o estado na peça que não rola.
- **D9. Teto da contagem.**
  - A: constante 99 agora; a porta no `KitDefaults` vem na E8, com os
    demais limites (K4), numa chave da família nav.
  - B: prop e `KitDefaults` já na E1.
  - **Recomendo A.** A E1 corrige o bug, e a E8 desenha os padrões juntos.
- **D10. `mainRef` com `scroll="document"`.**
  - A: `scroll` em vigor no contexto agora; o hook do rolador vem na E3.
  - B: mover o item inteiro para a E3.
  - **Recomendo A.** É uma linha de estado que destrava o app hoje, e a E3
    a consome.
- **D11. Prova do bug do `CodeBlock`.**
  - A: `play` na story `SemLinguagem`, que já existe, medindo os retângulos.
  - B: sem teste.
  - **Recomendo A.** Bug de layout se prova por `play` (`testing-policy.md`).
    Não é story nova, e o unitário em jsdom não tem layout.

## Tasks

As tasks T1 a T9 têm arquivos disjuntos e rodam em paralelo. Cada uma fecha
com `make check:fast PATHS="<arquivos dela>"` e o teste dela, que se vê
falhar antes. A T10 vem por último. T1 e T2 só funcionam juntas (a regra do
Base UI no CSS e o `disableStyleElements` no provider) e saem no mesmo PR,
como todo o resto.

1. **T1. CSS de terceiros no build (1a, 1d).**
   - Arquivos: `styles/theme.css`, `../scripts/build-css.mjs`,
     `exports.test.ts`.
   - Além do `check:fast`, rodar `make test:exports`.
2. **T2. `nonce` e Base UI (1b, 3.1).**
   - Arquivos: `lib/kit-provider.tsx`, `lib/theme.tsx`,
     `lib/csp-context.ts`, `lib/kit-provider.test.tsx`,
     `lib/kit-script.test.tsx`.
3. **T3. `CodeBlock` e `Markdown` (2.1, 2.5).**
   - Arquivos: `components/content/code-block/code-block.tsx`,
     `code-block.test.tsx`, `components/content/markdown/markdown.tsx`,
     `markdown-elements.tsx`, `markdown.test.tsx`,
     `apps/storybook/stories/content/code-block.stories.tsx`.
   - Além do `check:fast`, rodar
     `make storybook:tools ARGS="test run --changed"`.
4. **T4. `aria-live` e TSDoc do `Button` (2.2, 3.2).**
   - Arquivos: `components/data/data-table/table-view.tsx`,
     `data-table.test.tsx`, `components/actions/button/button.tsx`,
     `button.test.tsx`.
5. **T5. Plural (2.3).**
   - Arquivos: `lib/messages.ts`, `lib/messages/en-US.ts`,
     `lib/messages/en-US.test.tsx`, `lib/error-map.ts`,
     `lib/error-map.test.ts`, `components/form/fields/autocomplete-field.tsx`.
6. **T6. `Tabs` (2.4).**
   - Arquivos: `components/navigation/tabs/tabs.tsx`, `tabs.test.tsx`,
     `hooks/use-overflow-edges.ts`.
7. **T7. `Skeleton` (2.6).**
   - Arquivos: `components/feedback/skeleton/skeleton.tsx`,
     `skeleton.test.tsx`, `foundations/vocabulary.ts`.
8. **T8. Contagem da nav (2.7).**
   - Arquivos: `components/shell/nav/nav-badge.tsx`, `nav-list.tsx`,
     `nav-list.test.tsx`.
9. **T9. `AppShell` (2.8).**
   - Arquivos: `components/shell/app-shell/app-shell-context.ts`,
     `app-shell.tsx`, `app-shell.test.tsx`.
10. **T10. Guia e changeset.** Começa depois de T1 a T9.
    - No `../AGENTS.md`, só a parte manual:
      - o texto da 1c em "Primeira pintura e CSP";
      - na seção de densidade, a frase "Só os `Skeleton` `list` e `card`
        ficam no `default`." sai, e eles entram na lista dos que seguem a
        subárvore.
    - `.changeset/e1-csp-e-bugs.md`.
    - Rodar `make docs:agent-guide` (a parte nova do `Markdown` muda a
      tabela de partes) e `make check:fast REF=origin/main`.

## Changeset previsto

```md
---
"@geminexus/reactify": minor
---

CSP estrita e correções pontuais.

- CSP: a folha do sonner e a regra de rolagem do Base UI vêm no `theme.css`. O `KitProvider` ganha `nonce` (scripts do Base UI e `KitScript`) e desliga os `<style>` do Base UI. O guia traz a regra do SSR (`style-src-attr 'unsafe-inline'`).
- `CodeBlock` sem título nem linguagem: as ações voltam a flutuar sobre o código.
- `DataTable` anuncia "Atualizando" ao leitor de tela. O `Button` avisa em dev quando `success` passa de `undefined` a definido.
- Plural nas mensagens ("1 caractere", "1 opção", "1 letra"). `minLength`, `minItems`, `maxLength`, `maxItems` e `searchTooShort` recebem a contagem como segundo argumento.
- `Tabs` rolam só a faixa das abas, nunca a página, e revelam a aba ativa já ao montar.
- `Markdown`: parte nova `tableFrame`, para onde o `markdownStates` passa a apontar.
- `Skeleton` `list` e `card` seguem a densidade da subárvore.
- Contagem da nav formatada pelo `locale`, com teto "99+".
- `useAppShell().scroll` diz quem rola (`main` ou `document`).
```
