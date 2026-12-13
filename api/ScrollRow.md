# ScrollRow

Fileira que rola na horizontal: chips, avatares, cards e capas. Setas
sobrepostas às pontas (`arrows`, por breakpoint: só com estouro, sempre ou
nunca), gesto (dedo, trackpad e arraste do mouse; `swipe`), esmaecimento
nas pontas com conteúdo escondido, passo de uma página alinhada a um item
(`step`), snap opcional e sangria até a margem da página (`bleed`).

Cada filho direto vira um item (`li`); `ScrollRowItem` dá valor e estado
para a seleção opcional (`value`/`defaultValue`/`onValueChange`, marcada
pelo `select()` do item). Com seleção, a fileira é uma parada de Tab e as
setas do teclado andam entre os itens. O item ativo (o marcado, ou o link
com `aria-current`) entra à vista na montagem, a cada troca e quando a
largura muda; com `centerActive`, vai ao centro, como o item clicado.

Para um grupo de opções com papel próprio, use `ChipGroup`, `ButtonToggle`
ou `Tabs`; para uma faixa própria, o `useScrollRegion` de `helpers`.
`arrows`, `swipe`, `step`, `snap`, `centerActive`, `gap` e `itemWidth`
aceitam padrão pelo `KitDefaults` (chave `ScrollRow`).

```tsx
import { ScrollRow } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os itens. Cada filho direto é um item; `ScrollRowItem` dá valor e estado. |
| `label` | `string` | — | Nome acessível da fileira (a lista e, quando vira parada de Tab, a região). |
| `arrows` (aceita breakpoint) | `Responsive<ScrollRowArrows>` | `{ mobile: "never" }` | Setas: `auto` só com estouro (a da ponta some), `always` sempre (a da ponta fica desabilitada), `never` nunca. Por breakpoint, resolvido por CSS. Padrão: `{ mobile: "never" }` sobre `auto` (no celular, o gesto e o esmaecimento bastam). No `auto`, as setas ficam por cima das pontas esmaecidas e não ocupam espaço; no `always`, a lista recua a largura da seta nas duas pontas, para a seta fixa não cobrir o primeiro e o último item. |
| `swipe` (aceita breakpoint) | `Responsive<boolean>` | `true` | Rola pelo gesto (dedo, trackpad, arraste do mouse). `false`: só as setas e o foco rolam. Por breakpoint. Padrão: `true`. |
| `step` | `ScrollRowStep` | `"page"` | Passo das setas: `page` leva o primeiro item cortado à ponta oposta; `item` traz o próximo item cortado inteiro à vista. Padrão: `"page"`. |
| `snap` | `ScrollRowSnap \| false` | `false` | Onde o item para ao soltar o gesto. Padrão: `false` (sem snap). |
| `centerActive` | `boolean` | `false` | O item ativo (o marcado ou o link da página atual, `aria-current`) e o item clicado vão para o centro. Padrão: `false` (o ativo só entra à vista e o clique não rola). A fileira acha o link ativo a cada render dela: a rota vem do `currentPath` do `KitProvider`, que a renderiza de novo. Um link que marca `aria-current` sozinho, sem render da fileira, não é trazido à vista. |
| `bleed` (aceita breakpoint) | `Responsive<boolean>` | `false` | A fileira vaza até a borda da página (`--page-gutter` da `Page` e do `Container`); o primeiro item segue alinhado ao conteúdo (com `arrows` em `always`, recuado da largura da seta). Fora deles não faz nada. Por breakpoint (`{ mobile: true }`). Padrão: `false`. |
| `gap` (aceita breakpoint) | `Responsive<SpaceToken>` | `"sm"` | Espaço entre os itens, da escala. Por breakpoint. Padrão: `"sm"`. |
| `itemWidth` (aceita breakpoint) | `Responsive<string>` | — | Largura de cada item: um token de espaço (`"44"`, 44 × `--spacing`), um valor CSS (`"176px"`, `"11rem"`, `"var(--capa)"`) ou `"auto"`. Por breakpoint (`{ base: "36", md: "44" }`); abaixo do primeiro breakpoint dado, `auto`. O conteúdo do item ocupa a largura toda e encolhe com ela (o texto quebra): cartões e capas saem do mesmo tamanho. `%` não vale (a lista cresce com os itens); valor inválido avisa em dev e vale `auto`. Padrão: sem largura (cada item mede o próprio conteúdo). Um item só muda pelo `style={{ width }}` do `ScrollRowItem` (uma classe de largura perde para a do breakpoint). |
| `value` | `string \| null` | — | Item marcado (controlado). `null`: nenhum. |
| `defaultValue` | `string \| null` | `null` | Item marcado no início (não controlado). Padrão: `null`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<ScrollRowPart, ScrollRowClassState>` | — | Classes por parte (`scrollRowParts`). Cada parte aceita texto ou função do estado (`ScrollRowClassState`): `{ item: ({ selected }) => (selected ? "font-medium" : undefined) }`. |
| `slotProps` | `SlotProps<ScrollRowSlotProps>` | — | Props das subpeças (`ScrollRowSlotProps`): `scrollButton` vai às duas setas (`variant`, `color`, `rounded`, `className`…). @example <ScrollRow label="Capas" slotProps={{ scrollButton: { variant: "flat", color: "primary" } }}>…</ScrollRow> |
| `slots` | `Slots<{ scrollButton: ScrollRowScrollButtonSlot; }>` | — | Conteúdo trocável por parte: `scrollButton` desenha cada seta (`ScrollRowScrollButtonSlot`), com `renderDefault` para embrulhar a do kit. Aplique o `className` recebido para manter a posição e o modo (`arrows`), e chame `scroll` no clique. A seta própria leva `tabIndex={-1}` (fica fora da ordem do Tab, como a do kit: o teclado rola pelo foco), `aria-label={label}` e `aria-controls={controls}`. @example slots={{ scrollButton: ({ side, label, controls, scroll, className, atEdge }) => <MinhaSeta lado={side} className={className} aria-label={label} aria-controls={controls} tabIndex={-1} aria-disabled={atEdge} onClick={scroll} /> }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string) => void` | Chamado com o valor do item marcado pelo `select()` do item. |

## Slots

- `slots.scrollButton`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ScrollRowScrollButtonSlot>`

## Partes

- `className`
  - `data-overflow`: O conteúdo passa da largura visível.
  - `data-scroll-start`: Há itens escondidos antes do início.
  - `data-scroll-end`: Há itens escondidos depois do fim.
  - `data-dragging`: Arraste com o mouse em andamento.
- `classNames.viewport`
  - `data-scroll-start`: Há itens escondidos antes do início.
  - `data-scroll-end`: Há itens escondidos depois do fim.
- `classNames.list`
- `classNames.item`
  - `data-selected`: O item marcado (`value`).
  - `data-disabled`: Item que não se marca (`disabled` do `ScrollRowItem`).
- `classNames.scrollButton`
  - `data-side` (`"start" | "end"`): O lado da seta, no sentido da leitura.

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ScrollRowArrows](https://geminexus.github.io/Reactify/api/tipos/ScrollRowArrows.md), [ScrollRowClassState](https://geminexus.github.io/Reactify/api/tipos/ScrollRowClassState.md), [ScrollRowPart](https://geminexus.github.io/Reactify/api/tipos/ScrollRowPart.md), [ScrollRowScrollButtonSlot](https://geminexus.github.io/Reactify/api/tipos/ScrollRowScrollButtonSlot.md), [ScrollRowSlotProps](https://geminexus.github.io/Reactify/api/tipos/ScrollRowSlotProps.md), [ScrollRowSnap](https://geminexus.github.io/Reactify/api/tipos/ScrollRowSnap.md), [ScrollRowStep](https://geminexus.github.io/Reactify/api/tipos/ScrollRowStep.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [SpaceToken](https://geminexus.github.io/Reactify/api/tipos/SpaceToken.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ScrollRow.json](https://geminexus.github.io/Reactify/api/ScrollRow.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
