# ChipGroup

Grupo de chips que marcam: filtros de status, categorias, tamanhos. Uma
parada de Tab no grupo e as setas entre os chips; o marcado tem
`aria-pressed` e a superfície `tonal` no `color`, e o solto fica no
`variant` em neutro. Com `filter`, o marcado ganha o ✓. Sem `multiple`,
marcar um desmarca o outro; com `mandatory`, o último marcado não desmarca.
O chip com `disabled` em texto mostra o motivo, como o `Button`. Os chips
quebram de linha quando não cabem. O `label` aceita nó (com o `textValue`
como nome); `itemProps` põe props no botão de cada chip, `slotProps.chip`
ajusta o `Chip` e `slots.chip` troca o chip inteiro. O `color` do item
desenha a amostra (um ponto na cor exata).

`variant`, `color`, `density`, `size`, `filter` e `slots` aceitam padrão
pelo `KitProvider` e pelo `KitDefaults` (chave `ChipGroup`); `className` e
`classNames` somam às da instância.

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
| `size` (aceita breakpoint) | `Responsive<ChipSize>` | — | Tamanho de cada chip: `md` (padrão) ou `lg`, a altura do `Button` `lg`, para chips tocados no celular. Aceita valor por breakpoint (`{ base: "lg", md: "md" }`). |
| `wrap` (aceita breakpoint) | `Responsive<boolean>` | — | Quebra os chips em linhas (`true`, o padrão) ou os põe numa linha só que rola de lado (`false`), com os chips no tamanho deles e as pontas esmaecidas onde há chip escondido. Aceita valor por breakpoint, resolvido por CSS: `{ mobile: false }` rola no celular e quebra acima dele. Para a linha encostar nas bordas da tela, desfaça o respiro da página no `className` (`-mx-4 px-4`): a rolagem vai até a borda e o primeiro chip fica alinhado ao texto. @example <ChipGroup label="Gênero" items={genres} wrap={{ mobile: false }} /> |
| `disabled` | `boolean` | `false` | Bloqueia o grupo todo. |
| `itemProps` | `(item: ChipGroupItem, state: ChipGroupItemState) => ItemDomProps \| undefined` | — | Props do botão de cada chip: marcar para teste, medir, pré-carregar. O kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`, `data-*` dos `States`); `className` e `style` somam; os eventos encadeiam, o do kit primeiro. @example itemProps={(item) => ({ "data-testid": `status-${item.value}` })} |
| `slotProps` | `SlotProps<ChipGroupSlotProps>` | — | Props da subpeça `chip` (`ChipGroupSlotProps`), somadas às do grupo. |
| `slots` | `Slots<{ chip: ChipGroupChipSlotVars; }>` | — | O chip inteiro (`chip`): recebe `{ item, pressed, disabled, props }` e o `renderDefault`, o `Chip` do kit, para embrulhá-lo ou somar um selo. Sem chamá-lo, o app desenha o dele: espalhe `props` no seu `<button>` para ele seguir marcando, com o foco das setas e o nome do chip. @example slots={{ chip: ({ item, props }) => <button {...props} className="size-8 rounded-full" style={{ background: cores[item.value] }} /> }} |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ChipGroupPart>` | — | Classes por parte (`chipGroupParts`): `chip` (cada chip). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

## Slots

- `slots.chip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChipGroupChipSlotVars>`

## Partes

- `classNames.chip`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo" | "stamp"`): O estilo do chip em vigor: o do grupo, ou `tonal` quando escolhido.
  - `data-color`: O papel do chip em vigor: `neutral` solto, o `color` do grupo quando escolhido.
  - `data-pressed`: Chip escolhido.
  - `data-selected`: Chip escolhido num grupo `filter` (com o ✓).
  - `data-disabled`: Chip bloqueado (`disabled` do item ou do grupo).
- `classNames.count`

Tipos do kit citados: [ChipGroupChipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChipGroupChipSlotVars.md), [ChipGroupItem](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItem.md), [ChipGroupItemState](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItemState.md), [ChipGroupPart](https://geminexus.github.io/Reactify/api/tipos/ChipGroupPart.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ChipGroup.json](https://geminexus.github.io/Reactify/api/ChipGroup.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
