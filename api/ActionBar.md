# ActionBar

Barra de ações de uma página, painel ou seleção: o `children` no início e
as ações no fim. A ação destrutiva nunca fica lado a lado com a primária:
vai sempre para "Mais ações", no fim do menu. Se a destrutiva precisa ficar
à vista, ela é a `primaryAction` (com `destructive`). Sem largura para
tudo, as ações vão para "Mais ações" uma a uma, a de menor `priority`
primeiro; `overflow: "never"` deixa uma ação sempre à vista e `"always"`,
sempre no menu. O menu guarda a ordem de `actions`. No servidor e antes de
medir, toda ação `auto` fica à vista (`data-overflow="none"`). Ação com `confirm`
pergunta antes de rodar; com `loading`, fica desabilitada com o indicador.
Com `aria-label`, a barra é um `group` com esse nome.

```tsx
import { ActionBar } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro). Encolhe antes das ações. Texto solto (string ou número) corta com o texto inteiro em tooltip. A largura do início vem do conteúdo e entra na medida do recolher: texto longo dentro de um elemento vai num `TruncatedText`, senão ele é medido já encolhido. |
| `variant` | `ActionBarVariant` | `"plain"` | Superfície da barra. Padrão: `plain`. |
| `classNames` | `ClassNames<ActionBarPart>` | — | Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. |
| `primaryAction` | `ActionConfig` | — | A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). |
| `actions` | `ReadonlyArray<ActionConfig>` | `[]` | As demais ações, na ordem em que aparecem. Padrão: nenhuma. |
| `overflowBelow` | `number \| false` | — | Largura, em px, que sobra para as ações (a barra menos o início) abaixo da qual só a primária e as ações `overflow: "never"` ficam à vista e as demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o que não cabe, pela `priority` de cada uma (sem ela, de trás para frente). A barra ocupa a largura do contêiner, então recolhe igual num painel estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe pela largura (as `always` e as destrutivas seguem no menu). A barra mede a própria largura; num contêiner do tamanho do conteúdo (ações num cabeçalho em linha), passe `false`. No `headerActions` do `Card`, o `false` já vem por padrão. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada ação (`ActionItemPropsFn`): o botão à vista, a primária e o item de "Mais ações". O kit vence no estado; classes somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `slotProps` | `SlotProps<ActionBarSlotProps>` | — | Props das subpeças do kit (`ActionBarSlotProps`): `primaryButton`, `button` e `overflowMenu`. Aceita padrão pelo `KitDefaults` (chave `ActionBar`); a instância vence. @example <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-variant` (`"plain" | "bar"`): A superfície em vigor (`variant`).
  - `data-overflow` (`"none" | "partial" | "collapsed"`): `none`: toda ação `auto` à vista (também no servidor e antes de medir); `partial`: parte delas foi para “Mais ações” por falta de largura; `collapsed`: abaixo de `overflowBelow`, só a primária e as `never` à vista.
- `classNames.start`
- `classNames.action`
- `classNames.primary`

Tipos do kit citados: [ActionBarPart](https://geminexus.github.io/Reactify/api/tipos/ActionBarPart.md), [ActionBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarSlotProps.md), [ActionBarVariant](https://geminexus.github.io/Reactify/api/tipos/ActionBarVariant.md), [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ActionBar.json](https://geminexus.github.io/Reactify/api/ActionBar.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
