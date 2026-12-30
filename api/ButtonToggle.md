# ButtonToggle

Grupo de botões de alternância: a exibição em lista ou grade, o período de
um relatório, a formatação do texto. Uma parada de Tab no grupo e as setas
entre os itens; o marcado tem `aria-pressed`. Sem `multiple`, marcar um
desmarca o outro; com `mandatory`, o último marcado não desmarca.

Cada item é desenhado pelo `buttonStyle` do kit (o mesmo do `Button`): 44px
de altura no celular. O item com `disabled` em texto mostra o motivo como o
`Button`. `iconOnly` mostra só os ícones, com o `label` de cada item como
nome e dica.

Quando os itens não cabem na largura, o trilho de dentro rola na horizontal
e esmaece a ponta que esconde itens (`data-scroll-start`, `data-scroll-end`,
na raiz e no trilho), sem apagar a borda da moldura; o
item marcado entra à vista ao montar e a cada troca. No trilho (`tonal` e
`solo`), sem `multiple`, a marca do item escolhido desliza até o novo
(parte `indicator`); no movimento reduzido, troca de uma vez.

`variant`, `color`, `rounded` e `density` aceitam padrão pelo `KitProvider`
e pelo `KitDefaults` (chave `ButtonToggle`); `className` e `classNames`
somam às da instância. `density` e `iconOnly` aceitam valor por breakpoint
(`buttonToggleResponsiveProps`).

```tsx
import { ButtonToggle } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Ref da moldura do grupo, junto de `className` e das demais props nativas. Quem rola é o trilho de dentro (`[data-slot=button-toggle-track]`), não a moldura. |
| `items` (obrigatória) | `ReadonlyArray<ButtonToggleItem>` | — | Os itens, na ordem em que aparecem. |
| `value` | `ReadonlyArray<string>` | — | Valores marcados (controlado). |
| `defaultValue` | `ReadonlyArray<string>` | — | Valores marcados no início (não controlado). Padrão: nenhum. |
| `multiple` | `boolean` | `false` | Marca vários itens ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). |
| `mandatory` | `boolean` | `false` | Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. |
| `iconOnly` (aceita breakpoint) | `Responsive<boolean>` | `false` | Só o ícone de cada item; o `label` vira o nome acessível e a dica. Aceita valor por breakpoint (`{ mobile: true }`: só ícones no celular), resolvido por JS: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `label` (obrigatória) | `string` | — | Nome acessível do grupo ("Exibição", "Período"). |
| `variant` | `ButtonToggleVariant` | `"outlined"` | Estilo do grupo. Padrão: `outlined`. |
| `block` (aceita breakpoint) | `Responsive<boolean>` | `false` | Largura toda, com os itens iguais (`flex-1`). Aceita valor por breakpoint (`block={{ mobile: true }}`), resolvido por CSS. Padrão: `false` (a largura do conteúdo). |
| `color` | `KitColor` | `"primary"` | Papel da cor do item marcado: um tom do kit ou uma cor livre. Padrão: `primary`. |
| `rounded` | `KitRounded` | — | Raio do grupo no lugar do raio do botão. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura: `compact` (32px), `default` (44px no celular, 36px na mesa) ou `comfortable`. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS. |
| `disabled` | `boolean` | — | Bloqueia o grupo todo. |
| `itemProps` | `(item: ButtonToggleItem, state: ButtonToggleItemState) => ItemDomProps \| undefined` | — | Props do botão de cada item: marcar para teste, medir, pré-carregar. O kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`, `data-*` dos `States`); `className` e `style` somam; os eventos encadeiam, o do kit primeiro. @example itemProps={(item) => ({ "data-testid": `periodo-${item.value}` })} |
| `slotProps` | `SlotProps<ButtonToggleSlotProps>` | — | Props da subpeça `tooltip` (`ButtonToggleSlotProps`). |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ButtonTogglePart>` | — | Classes por parte (`buttonToggleParts`): `item` (cada botão), `pressed` (só o item marcado) e `icon` (a casa do ícone). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onScroll` | `UIEventHandler<HTMLDivElement>` | Chamado quando o trilho rola. O `scrollLeft` e o `currentTarget` do evento são do trilho (`[data-slot=button-toggle-track]`), não do `ref`. |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-variant` (`"outlined" | "tonal" | "solo" | "text"`): O estilo do grupo em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): o tom do item escolhido.
  - `data-scroll-start`: Os itens não cabem e há item escondido antes da vista (o trilho rola).
  - `data-scroll-end`: Os itens não cabem e há item escondido depois da vista (o trilho rola).
- `classNames.track`
  - `data-scroll-start`: Os itens não cabem e há item escondido antes da vista (o trilho rola).
  - `data-scroll-end`: Os itens não cabem e há item escondido depois da vista (o trilho rola).
- `classNames.item`
  - `data-pressed`: Item escolhido.
  - `data-disabled`: Item bloqueado (`disabled` do item ou do grupo).
- `classNames.pressed`
- `classNames.indicator`
- `classNames.icon`
- `classNames.count`

Tipos do kit citados: [ButtonToggleItem](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleItem.md), [ButtonToggleItemState](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleItemState.md), [ButtonTogglePart](https://geminexus.github.io/Reactify/api/tipos/ButtonTogglePart.md), [ButtonToggleSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleSlotProps.md), [ButtonToggleVariant](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ButtonToggle.json](https://geminexus.github.io/Reactify/api/ButtonToggle.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
