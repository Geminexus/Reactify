# Skeleton

Lugar do conteúdo enquanto ele carrega. O bloco simples (sem `preset`) é
decorativo; os presets são o placeholder de uma região inteira e anunciam o
carregamento com `messages.loading` (ou o `aria-label` recebido).

O `density` dos presets `table`, `list` e `card` aceita valor por breakpoint
(`{ base: "compact", md: "default" }`) e padrão pelo `KitProvider` e pelo
`KitDefaults` (chave `Skeleton`, ou a `global`). Sem prop nem padrão, os presets
`table`, `list` e `card` seguem a densidade da subárvore (`data-density` do
ancestral ou o `data-kit-density` do `<html>`; `default` sem nenhuma).

Partes (`skeletonParts`): `block`, cada forma que pulsa. `className` é a
região; `className` e `classNames` somam aos dos padrões (chave `Skeleton`).
As props nativas de `div` e a `ref` chegam à raiz (a região que anuncia, ou o
próprio bloco); estados em `skeletonStates`. O `hide` esconde o esqueleto enquanto carrega; com `loading={false}`, o
preset devolve só os filhos, sem raiz, e o `hide` não vale (aviso em dev).

```tsx
import { Skeleton } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `preset` | `"table" \| "text" \| "list" \| "card" \| "avatar"` | — | Parágrafo: `lines` linhas, a última mais curta. Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a descrição das colunas reais (cabeçalho e largura). Abaixo do `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a `DataTable`. É contêiner de consulta: a largura vem do pai (num pai que encolhe ao conteúdo, dê largura a ele). Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. Cartão: título (com avatar, se pedido) e `lines` linhas de texto. Avatar: o círculo de 40px. |
| `classNames` | `ClassNames<SkeletonPart>` | — | Classes por parte: `block` é cada forma que pulsa (as do preset e o próprio bloco simples). `className` é a região (no bloco simples, o próprio bloco). |
| `loading` | `boolean` | — | `false` desenha só os `children`, sem a região que anuncia "Carregando"; `true` (padrão) desenha o preset no lugar deles. Com `children`, o esqueleto vira o envoltório do conteúdo: `loading={query.isPending}`. |
| `lines` | `number` | — | Quantidade de linhas do parágrafo. Padrão: 3. Linhas de texto sob o título. Padrão: 3. |
| `cardBelow` | `false \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`; aceita padrão pelo `KitDefaults` (chave `Skeleton`). |
| `rows` | `number` | — | Linhas abaixo do cabeçalho. Padrão: 5. Quantidade de itens. Padrão: 4. |
| `columns` | `number \| readonly SkeletonColumn[]` | — | Quantidade de colunas ou a descrição das colunas reais (cabeçalho e largura), para o esqueleto ter a forma da tabela. Padrão: 4. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a altura da linha real; os cartões do contêiner estreito usam o mesmo degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS. Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. |
| `avatar` | `boolean` | `false` | Círculo de avatar à esquerda de cada item. Padrão: `false`. Círculo de avatar ao lado do título. Padrão: `false`. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-preset` (`"text" | "table" | "list" | "card" | "avatar"`): O preset em vigor (`preset`); o bloco simples não o tem.
  - `data-card-below` (`"sm" | "md" | "lg" | "xl" | "none"`): Preset `table`: o corte do modo cartão (`cardBelow`; `none` com `false`), que a variante `table-card:` lê.
- `classNames.block`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SkeletonColumn](https://geminexus.github.io/Reactify/api/tipos/SkeletonColumn.md), [SkeletonPart](https://geminexus.github.io/Reactify/api/tipos/SkeletonPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Skeleton.json](https://geminexus.github.io/Reactify/api/Skeleton.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
