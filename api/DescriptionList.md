# DescriptionList

Pares de rótulo e valor em texto: os dados de um pedido, de um cliente, de
uma fatura. É uma lista de definição (`dl`, `dt`, `dd`): o leitor de tela
anuncia cada termo com a definição dele.

O layout (`inline` ou `stacked`) e as colunas seguem a largura da própria
lista, não a da tela: dentro de um cartão estreito ou de um painel, a lista
se arruma pelo espaço que tem.

Partes (`descriptionListParts`): `list`, `item`, `label`, `value` e `icon`;
a raiz segue no `className`. `className`, `classNames`, `slots`, `layout`,
`columns` e `density` aceitam padrão pelo `KitDefaults` (chave
`DescriptionList`).

```tsx
import { DescriptionList } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly DescriptionListItem[]` | — | Os pares, na ordem: `{ label, value }`, com `icon`, `fullWidth`, `id` e `className` opcionais. |
| `layout` (aceita breakpoint) | `Responsive<DescriptionListLayout>` | `"inline"` | Como cada par se arruma: `inline`, o rótulo à esquerda e o valor à direita, alinhados entre os pares; `stacked`, o rótulo acima do valor. Aceita valor por breakpoint, da largura da própria lista (`{ base: "stacked", sm: "inline" }`); `mobile` segue a tela. |
| `columns` (aceita breakpoint) | `Responsive<GridColumns>` | `1` | Colunas de pares, de 1 a 4, por breakpoint da largura da própria lista (`{ base: 1, md: 2 }`). Um par com `fullWidth` ocupa a linha inteira. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | O respiro de cada par, na escala da linha. Sem ela, segue a densidade da subárvore. Aceita valor por breakpoint, da largura da própria lista. |
| `loading` | `boolean` | — | Carregando: o valor de cada par vira esqueleto, numa região que anuncia "Carregando"; os rótulos ficam. Sem `items`, desenha três pares de esqueleto. |
| `empty` | `ReactNode` | — | O que mostrar sem pares (`items` vazio), fora do carregando. Padrão: nada. |
| `className` | `string` | — | Classes extras na raiz (o contêiner da lista). |
| `classNames` | `ClassNames<DescriptionListPart>` | — | Classes por parte (`descriptionListParts`): `list` (o `dl`, a grade das colunas), `item` (cada par), `label` (o `dt`), `value` (o `dd`) e `icon` (o ícone do rótulo). Para um par só, use o `className` do item. |
| `slots` | `Slots<{ label: DescriptionListSlotVars; value: DescriptionListSlotVars; }>` | — | Conteúdo do rótulo e do valor de cada par, em nó ou em função com `renderDefault`; recebem o `item` e o `index`. O kit mantém o `dt` e o `dd` em volta. O `value` não roda com `loading`. @example slots={{ value: ({ item }, renderDefault) => item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault() }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.label`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DescriptionListSlotVars>`
- `slots.value`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DescriptionListSlotVars>`

## Partes

- `className`
  - `data-layout` (`"inline" | "stacked"`): O layout em vigor: o `layout` resolvido pelo breakpoint da largura da própria lista. No servidor e antes da medida, vale o da `base`.
  - `data-loading`: Carregando (`loading`).
  - `data-empty`: Sem pares (`items` vazio), fora do carregando.
- `classNames.list`
- `classNames.item`
- `classNames.label`
- `classNames.value`
- `classNames.icon`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DescriptionListItem](https://geminexus.github.io/Reactify/api/tipos/DescriptionListItem.md), [DescriptionListLayout](https://geminexus.github.io/Reactify/api/tipos/DescriptionListLayout.md), [DescriptionListPart](https://geminexus.github.io/Reactify/api/tipos/DescriptionListPart.md), [DescriptionListSlotVars](https://geminexus.github.io/Reactify/api/tipos/DescriptionListSlotVars.md), [GridColumns](https://geminexus.github.io/Reactify/api/tipos/GridColumns.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DescriptionList.json](https://geminexus.github.io/Reactify/api/DescriptionList.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
