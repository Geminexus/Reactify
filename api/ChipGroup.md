# ChipGroup

Grupo de chips que marcam: filtros de status, categorias, tamanhos. Uma
parada de Tab no grupo e as setas entre os chips; o marcado tem
`aria-pressed` e a superfície `tonal` no `color`, e o solto fica no
`variant` em neutro. Com `filter`, o marcado ganha o ✓. Sem `multiple`,
marcar um desmarca o outro; com `mandatory`, o último marcado não desmarca.
O chip com `disabled` em texto mostra o motivo, como o `Button`. Os chips
quebram de linha quando não cabem.

`variant`, `color`, `density` e `filter` aceitam padrão pelo `KitProvider`
e pelo `KitDefaults` (chave `ChipGroup`); `className` e `classNames` somam
às da instância.

```tsx
import { ChipGroup } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `ReadonlyArray<ChipGroupItem>` | — | Os chips, na ordem em que aparecem. |
| `value` | `ReadonlyArray<string>` | — | Valores marcados (controlado). |
| `defaultValue` | `ReadonlyArray<string>` | — | Valores marcados no início (não controlado). Padrão: nenhum. |
| `multiple` | `boolean` | `false` | Marca vários chips ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). |
| `mandatory` | `boolean` | `false` | Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. |
| `filter` | `boolean` | `false` | Filtro: o chip marcado ganha o ✓ antes do rótulo. Padrão: `false`. |
| `label` (obrigatória) | `string` | — | Nome acessível do grupo ("Status do pedido"). |
| `variant` | `ChipVariant` | `"outlined"` | Estilo do chip solto; o marcado é sempre `tonal` no `color`. Padrão: `outlined`. |
| `color` | `KitColor` | `"primary"` | Papel da cor do chip marcado: um tom do kit ou uma cor livre. Padrão: `primary`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura e espaçamento de cada chip. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `disabled` | `boolean` | `false` | Bloqueia o grupo todo. |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ChipGroupPart>` | — | Classes por parte (`chipGroupParts`): `chip` (cada chip). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.chip`
  - `data-pressed`: Chip escolhido.
  - `data-selected`: Chip escolhido num grupo `filter` (com o ✓).
  - `data-disabled`: Chip bloqueado (`disabled` do item ou do grupo).

Tipos do kit citados: [ChipGroupItem](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItem.md), [ChipGroupPart](https://geminexus.github.io/Reactify/api/tipos/ChipGroupPart.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ChipGroup.json](https://geminexus.github.io/Reactify/api/ChipGroup.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
