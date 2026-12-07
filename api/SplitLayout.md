# SplitLayout

Duas colunas: conteúdo principal e uma lateral de largura configurável.
A partir do breakpoint `stackBelow` (`lg` por padrão) ficam lado a lado; abaixo
dele empilham, com a lateral depois do conteúdo. `asideWidth`, `asideSide`,
`stackBelow`, `stickyOffset`, `className` e `classNames` aceitam padrão pelo
`KitDefaults` (chave `SplitLayout`).

Cada painel é contêiner de breakpoint: o `hide` e os valores por breakpoint
do conteúdo seguem a largura do painel (`breakpointsOf="screen"` volta à
tela).

```tsx
import { SplitLayout } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `aside` (obrigatória) | `ReactNode` | — | Coluna lateral: detalhes, metadados, resumo do pedido. |
| `asideLabel` | `string` | — | Nome acessível da coluna lateral ("Resumo do pedido"). |
| `asideWidth` | `string` | `"80"` | Largura da lateral. Dois formatos: - só número (`"80"`): token de espaçamento do tema (80 × `--spacing` = 20rem); - valor CSS (`"18rem"`, `"30%"`, `"var(--aside-w)"`, `"calc(...)"`): usado como veio. Qualquer outra coisa lança erro. Padrão: `"80"` (20rem). |
| `asideSide` | `SplitLayoutAsideSide` | `"end"` | Lado da lateral a partir do breakpoint `stackBelow`. `end` (padrão) a põe depois do conteúdo; `start`, antes. Só o visual muda: no DOM (ordem de leitura e do Tab) o conteúdo vem sempre primeiro, e empilhado ele fica antes da lateral. |
| `stackBelow` | `KitBreakpoint` | `"lg"` | Breakpoint a partir do qual as colunas ficam lado a lado; abaixo dele empilham (`sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px). Padrão: `lg`. O `sticky` e o `fill` só agem a partir dele. |
| `fill` | `boolean` | `false` | Ocupa a altura do contêiner (que precisa ter altura definida). A partir do breakpoint `stackBelow`, cada painel rola por conta própria e o `sticky` é ignorado; abaixo dele empilha e a página rola. Painel que rola por dentro entra na ordem do Tab, para rolar pelas setas. |
| `mainLabel` | `string` | — | Nome do conteúdo principal quando ele rola por dentro (preso com `sticky="start"` ou com `fill`): aí ele recebe o Tab e vira uma região com este nome. Padrão: a mensagem `splitLayoutMain` do kit ("Conteúdo principal"). |
| `sticky` | `SplitLayoutSticky` | — | Lado que acompanha a rolagem da página e fica à vista. `end` prende a lateral; `start`, o conteúdo. Vale só a partir do breakpoint `stackBelow` (`lg`, 1024px, por padrão): abaixo dele as colunas empilham e nada fica preso. Um lado preso mais alto que a vista (o `main` do `AppShell`, pela variável `--shell-main-height`; fora dele, a tela) rola por dentro; só então ele entra na ordem do Tab, para rolar pelo teclado (empilhado ou cabendo na tela, não para o Tab). |
| `stickyOffset` | `string` | — | Distância do topo da tela em que o lado preso para. Dois formatos: - só número (`"4"`, `"1.5"`): token de espaçamento do tema (4 × `--spacing`); - valor CSS (`"4rem"`, `"64px"`, `"var(--header-h)"`, `"calc(...)"`, `"env(...)"`): usado como veio; a função é uma chamada só, com os parênteses balanceados. Qualquer outra coisa lança erro. Padrão: 4 × `--spacing` somados à altura do cabeçalho preso da `Page` (`--page-header-height`, `0` fora dela ou sem `stickyHeader`): a lateral para abaixo dele, não por baixo. Um valor explícito é usado como veio, sem somar o cabeçalho. |
| `className` | `string` | — | Classes extras do contêiner das duas colunas. Para sobrescrever uma classe responsiva do kit (`lg:gap-8`), use o mesmo prefixo de breakpoint. |
| `classNames` | `ClassNames<SplitLayoutPart>` | — | Classes extras de cada parte: `main` (o conteúdo) e `aside` (a lateral). |
| `children` (obrigatória) | `ReactNode` | — | Conteúdo principal: antes da lateral no DOM e, empilhado, acima dela. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha `@container`, e as variantes `@kit-md:` do conteúdo a consultam; `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue sempre a tela. O `hide` da própria peça segue o escopo de fora. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.main`
- `classNames.aside`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [SplitLayoutAsideSide](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutAsideSide.md), [SplitLayoutPart](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutPart.md), [SplitLayoutSticky](https://geminexus.github.io/Reactify/api/tipos/SplitLayoutSticky.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SplitLayout.json](https://geminexus.github.io/Reactify/api/SplitLayout.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
