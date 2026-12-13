# ScrollIndex

Índice de rolagem rápida (o A–Z dos contatos) ao lado de uma lista longa,
com seções livres (letras, anos, estados). No mouse, uma coluna de rótulos
clicáveis ao lado da lista; no toque, uma faixa presa à borda direita, de
segurar e arrastar (o salto espera o dedo repousar e acontece na hora ao
soltar). As duas aparecem enquanto a lista rola e somem com fade um pouco
depois de ela parar; o mouse ou o foco na coluna e um toque na faixa as
trazem de volta. Enquanto rola, um chip no topo diz a seção à vista. No
movimento reduzido, nada de transição.

A lista marca a posição de cada item com `indexPosition(posição)` (no
`itemProps` da `List`, no `rowProps` da `DataTable`). Com `onJump`, a
lista carregada sob demanda traz a seção, e o kit a alinha quando chega;
com a `List` de rolagem nos dois sentidos (`onStartReached`), a parte de
antes entra acima sem tirar o item do lugar.

```tsx
import { ScrollIndex } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `sections` (obrigatória) | `ReadonlyArray<ScrollIndexSection>` | — | Onde cada seção começa, em ordem: o rótulo e a posição do primeiro item (o `data-index-pos` dele). Sem seções (uma ordem que não é por nome), a faixa e o chip não aparecem. |
| `labels` | `ReadonlyArray<string>` | — | Os rótulos da faixa, em ordem, inclusive os sem itens (aparecem apagados). Padrão: os rótulos de `sections`. Para o A–Z completo, `AZ_INDEX_LABELS`. |
| `label` | `string` | — | Nome acessível da faixa. Padrão: `messages.scrollIndex`. |
| `layout` (aceita breakpoint) | `Responsive<ScrollIndexLayout>` | `{ mobile: "strip" }` | A forma da faixa: `column` (coluna ao lado) ou `strip` (faixa na borda para arrastar). Aceita valor por breakpoint, resolvido por JS. Padrão: `{ mobile: "strip" }` (a faixa no celular, a coluna acima dele). |
| `inset` | `number` | — | A faixa fixa sobre a lista no topo (uma barra de abas), em px: o item do salto fica logo abaixo dela, e o chip e a coluna também. Padrão: o topo coberto pela casca (`useShellGeometry().insets.top`). |
| `scrollRoot` | `Element \| null` | — | O rolador quando não é o `main` da casca nem a tela (como na `List`). |
| `hideDelay` | `number` | `600` | Quanto tempo depois da rolagem parar a faixa e o chip somem, em ms. Padrão: 600. |
| `dragDelay` | `number` | `140` | Quanto o dedo repousa num rótulo da `strip` antes do salto, em ms. Padrão: 140. |
| `children` (obrigatória) | `ReactNode` | — | A lista indexada (`List` ou `DataTable`), com os itens marcados por `indexPosition`. |
| `className` | `string` | — | Classes da raiz (a grade da lista e da coluna). |
| `classNames` | `ClassNames<ScrollIndexPart>` | — | Classes por parte (`scrollIndexParts`): `content`, `rail`, `item` e `chip`. |
| `slots` | `ScrollIndexSlots` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onJump` | `(label: string, offset: number) => void` | Chamada no salto, com a seção e a posição do primeiro item dela: a lista carregada sob demanda traz os itens da seção (a página dela). O kit leva o item da posição para logo abaixo da faixa do topo assim que ele é desenhado. Sem ela, os itens já estão todos na lista e o kit só rola. |

## Slots

- `slots.chip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ label: string; }>`
- `slots.item`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ label: string; present: boolean; active: boolean; }>`

## Partes

- `classNames.content`
- `classNames.rail`
  - `data-visible`: A faixa à vista (rolando, arrastando, mouse ou foco).
  - `data-dragging`: O dedo arrastando pela faixa (`strip`).
  - `data-layout`: A forma em vigor: `column` ou `strip`.
- `classNames.item`
  - `data-active`: A seção no topo da área visível (ou sob o dedo).
  - `data-disabled`: Rótulo sem itens (sem seção em `sections`).
- `classNames.chip`
  - `data-visible`: O chip à vista (rolando ou arrastando).

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ScrollIndexLayout](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexLayout.md), [ScrollIndexPart](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexPart.md), [ScrollIndexSection](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexSection.md), [ScrollIndexSlots](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexSlots.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ScrollIndex.json](https://geminexus.github.io/Reactify/api/ScrollIndex.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
