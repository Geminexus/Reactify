# Pagination

Paginação por botões, em quatro desenhos (`layout`): `numbers` (janela de
números, padrão), `arrows`, `edges` e `compact`. Só `numbers` muda por
largura: abaixo de `sm` (640px) de tela, ou quando a janela não cabe na
largura da peça (uma coluna estreita), cai em anterior, "Página X de Y" e
próxima.
A janela de `numbers` aceita `siblings` e `boundaries`, e `showEdges` põe
primeira e última nas pontas. Sem `page`, guarda a página sozinha
(`defaultPage`, padrão 1).

```tsx
import { Pagination } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `page` | `number` | — | Página atual, a partir de 1 (controlado: quem passa `page` a troca no `onPageChange`). Sem ela, a paginação guarda a página sozinha. Acima de `pageCount`, desenha a última página, sem chamar o `onPageChange`: quem controla corrige o próprio estado quando o total diminui. |
| `defaultPage` | `number` | `1` | Página inicial sem controlar (padrão 1). |
| `pageCount` (obrigatória) | `number` | — | Total de páginas. |
| `disabled` | `boolean` | — | Desabilita todos os botões (enquanto a página nova carrega, por exemplo); a página atual segue marcada e anunciada. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura dos botões a partir de `sm` (640px): `compact` 32px, `default` 36px, `comfortable` 40px. Abaixo de `sm` o alvo de toque fica em 44px. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", lg: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore. |
| `rounded` | `KitRounded` | — | Raio dos botões, no lugar do raio padrão do botão. |
| `layout` (aceita breakpoint) | `Responsive<PaginationLayout>` | — | O desenho (padrão `numbers`): - `numbers`: janela de números com reticências a partir de `sm` (640px) de tela, se ela cabe na largura da peça; abaixo disso, ou numa coluna estreita, só anterior, "Página X de Y" e próxima. Com a janela à vista, "Página X de Y" fica oculto, mas lido por leitor de tela. - `arrows`: só anterior e próxima; "Página X de Y" fica oculto, mas lido por leitor de tela (`aria-live`). - `edges`: primeira, anterior, "X de Y", próxima e última. - `compact`: anterior, "Página X de Y" e próxima. Sozinho, só `numbers` muda com a largura. Aceita valor por breakpoint (`{ mobile: "arrows" }`: só as setas no celular e, acima, o padrão), pela tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque troca os botões que existem: no servidor vale o da `base`, e a troca acontece na hidratação. Na DataTable, o rodapé usa a Pagination sem prop própria: o desenho vem dos padrões (`KitDefaults`, chave `Pagination`). |
| `showEdges` | `boolean` | `false` | Só em `numbers`: primeira e última página (« e ») nas pontas. Seguem a visibilidade dos números: abaixo de `sm` somem com eles. |
| `siblings` | `number` | — | Páginas de cada lado da atual na janela de `numbers` (padrão 1). |
| `boundaries` | `number` | — | Páginas coladas em cada ponta da janela de `numbers` (padrão 1). |
| `className` | `string` | — | Classes extras na raiz da paginação (o `nav`). |
| `classNames` | `ClassNames<PaginationPart>` | — | Classes por parte (`paginationParts`): `first`, `prev`, `next` e `last` (os botões de seta), `page` (cada número que não é o atual), `current` (só a página atual, no lugar de `page`), `ellipsis` (as reticências) e `summary` (o texto "X de Y"). Em `numbers`, os números, as reticências e as bordas só aparecem a partir de `sm` (640px), quando a janela cabe na peça, e o `summary` no caso contrário (com a janela à vista, ele segue montado como `sr-only`), por classes responsivas do kit: para vencê-las, use a mesma variante (`sm:block` nas partes da janela, `sm:not-sr-only` no `summary`). |
| `slots` | `Slots<{ summary: { page: number; pageCount: number; }; }>` | — | Conteúdo do `summary`, em todo desenho (inclusive o `sr-only` de `arrows` e o de `numbers` com a janela à vista); recebe `{ page, pageCount }` e o padrão. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onPageChange` | `(page: number) => void` | Recebe a página escolhida (a partir de 1), nos dois modos. |

## Slots

- `slots.summary`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ page: number; pageCount: number; }>`

## Partes

- `className`
  - `data-overflow` (`"none" | "collapsed"`): `collapsed`: em `numbers`, medida a peça, a janela de números não cabe na largura dela e vira o resumo (abaixo de `sm` de tela, o resumo vem pelo CSS e o valor segue `none`). `none`: a janela cabe, ou o `layout` não tem janela.
- `classNames.first`
- `classNames.prev`
- `classNames.next`
- `classNames.last`
- `classNames.page`
- `classNames.current`
- `classNames.ellipsis`
- `classNames.summary`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [PaginationLayout](https://geminexus.github.io/Reactify/api/tipos/PaginationLayout.md), [PaginationPart](https://geminexus.github.io/Reactify/api/tipos/PaginationPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Pagination.json](https://geminexus.github.io/Reactify/api/Pagination.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
