# Chip

Rótulo curto num tom: atributo, filtro aplicado, etiqueta, estado. Por
padrão é superfície estática (sem tinta no hover); só o botão de fechar é
interativo. Com `onClick` vira botão e com `href`, link (tinta no hover;
sem fechar). `variant="stamp"` é o carimbo de estado; `loading` gira o
ícone. `plain` só existe no clicável, e os padrões do Chip não o aceitam.
O botão aceita `selected` (filtro ligado, com ✓ e `aria-pressed`); o
clicável aceita `disabled`, com o motivo em texto como no `Button`. Para um
grupo de filtros, use o `ChipGroup`.

Numa linha, é pílula. Sem espaço, o rótulo quebra e a pílula vira cantos
de cartão; o texto nunca é cortado. Os ícones ficam centrados na primeira
linha do rótulo.

`variant`, `color` e `density` aceitam padrão pelo `KitProvider` e pelo
`KitDefaults` (chave `Chip`). Sem prop nem padrão, a densidade é a da subárvore
(`data-density` do ancestral, ou o `data-kit-density` do `<html>`; `default` sem
nenhum). Na mesma chave,
`className` e `classNames` somam às da instância.

Partes (`chipParts`): `prependIcon` e `appendIcon` (a casa de cada ícone),
`label` (o rótulo) e `close` (o botão de fechar, que vence o `className`
dos padrões do `Button`). A raiz segue no `className`.

```tsx
import { Chip } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `color` | `KitColor` | `"neutral"` | Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura e espaçamento. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `size` (aceita breakpoint) | `Responsive<ChipSize>` | `"md"` | Alvo e escala do chip. `md`: o de hoje (a altura sai da densidade). `lg`: a altura do `Button` `lg` (48px no celular, 40px de `sm:` em diante), com o conteúdo centrado na linha; para chip tocado no celular. Aceita valor por breakpoint (`{ base: "lg", md: "md" }`). Padrão: `md`. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `loading` | `boolean` | — | Em andamento: o `prependIcon` gira; sem ele, gira o ícone `loading` do `KitProvider`. Parado com movimento reduzido. |
| `children` (obrigatória) | `ReactNode` | — | Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. |
| `classNames` | `ClassNames<ChipPart, ChipClassState>` | — | Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e `close`. A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ChipClassState`): `{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }`. |
| `slotProps` | `SlotProps<ChipSlotProps>` | — | Props das subpeças do kit (`ChipSlotProps`): `tooltip`, a dica do motivo do `disabled` em texto (lado, alinhamento e classes do balão). @example <Chip onClick={filtrar} disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Brinquedos</Chip> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `ref` | `((instance: HTMLButtonElement \| null) => void \| (() => VoidOrUndefinedOnly)) \| RefObject<HTMLButtonElement \| null> \| ... 5 more ...` | — | A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). |
| `variant` | `ChipVariant` | `"tonal"` | Estilo da superfície. Padrão: `tonal`. `plain` só vale em chip clicável. |
| `href` | `string` | — | Destino; desenha o link do `linkRenderer`. |
| `selected` | `boolean` | — | Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`). |
| `disabled` | `boolean \| string` | — | Bloqueia o chip: o botão não chama o `onClick` e o link vira um `<span role="link" aria-disabled>` sem destino. Texto não vazio é o motivo, como no `Button`: o chip segue focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Com motivo, o Chip desenha um irmão `sr-only` (a descrição) ao lado da raiz. |
| `closable` | `boolean` | — | Mostra o botão de fechar, que chama `onClose`. Padrão: `true` quando há `onClose`; `false` o esconde mesmo com `onClose`. |
| `closeLabel` | `string` | — | Nome acessível do botão de fechar. Padrão: o texto do chip junto do `chipCloseNamed` das mensagens ("Remover Pedidos atrasados"); sem texto, o `chipClose` ("Remover"). |
| `type` | `"button"` | — | Só vale com `onClick`, e sempre `button`: o chip não envia formulário. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `(event: MouseEvent<HTMLButtonElement>) => void` | Chamado no clique, com o evento; desenha um botão. |
| `onClose` | `() => void` | Chamado ao clicar no botão de fechar; quem usa remove o chip. Sozinho, já mostra o fechar. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo" | "stamp"`): O estilo da superfície em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): um tom do kit ou a cor livre dada.
  - `data-selected`: Marcado: o filtro ligado (`selected`).
  - `data-disabled`: Bloqueado (`disabled`).
  - `data-loading`: Em andamento (`loading`).
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.label`
- `classNames.close`

Tipos do kit citados: [ChipClassState](https://geminexus.github.io/Reactify/api/tipos/ChipClassState.md), [ChipPart](https://geminexus.github.io/Reactify/api/tipos/ChipPart.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipSlotProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Chip.json](https://geminexus.github.io/Reactify/api/Chip.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
