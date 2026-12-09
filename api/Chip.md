# Chip

Rótulo curto num tom: atributo, filtro aplicado, etiqueta, estado. Por
padrão é superfície estática (sem tinta no hover); só o botão de fechar é
interativo. Com `onClick` vira botão e com `href`, link (tinta no hover;
sem fechar). `variant="stamp"` é o carimbo de estado; `loading` gira o
ícone. `plain` só existe no clicável, e os padrões do Chip não o aceitam.
O botão aceita `selected` (filtro ligado, com ✓ e `aria-pressed`); o
clicável aceita `disabled`. Para um grupo de filtros, use o `ChipGroup`.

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
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `loading` | `boolean` | — | Em andamento: o `prependIcon` gira; sem ele, gira o ícone `loading` do `KitProvider`. Parado com movimento reduzido. |
| `children` (obrigatória) | `ReactNode` | — | Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. |
| `classNames` | `ClassNames<ChipPart, ChipClassState>` | — | Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e `close`. A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ChipClassState`): `{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `variant` | `ChipVariant` | `"tonal"` | Estilo da superfície. Padrão: `tonal`. `plain` só vale em chip clicável. |
| `href` | `string` | — | Destino; desenha o link do `linkRenderer`. |
| `selected` | `boolean` | — | Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`). |
| `disabled` | `boolean` | — | Bloqueia o chip: o botão fica `disabled` (sem `onClick`) e o link vira um `<span aria-disabled>` sem destino. |
| `closable` | `boolean` | — | Mostra o botão de fechar, que chama `onClose`. Padrão: `true` quando há `onClose`; `false` o esconde mesmo com `onClose`. |
| `closeLabel` | `string` | — | Nome acessível do botão de fechar. Padrão: o `chipClose` das mensagens ("Remover"). |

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
  - `data-selected`: Marcado: o filtro ligado (`selected`).
  - `data-disabled`: Bloqueado (`disabled`).
  - `data-loading`: Em andamento (`loading`).
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.label`
- `classNames.close`

Tipos do kit citados: [ChipClassState](https://geminexus.github.io/Reactify/api/tipos/ChipClassState.md), [ChipPart](https://geminexus.github.io/Reactify/api/tipos/ChipPart.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Chip.json](https://geminexus.github.io/Reactify/api/Chip.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
