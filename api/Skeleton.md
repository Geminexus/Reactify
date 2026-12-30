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
| `preset` | `"form" \| "table" \| "text" \| "list" \| "card" \| "avatar" \| "metric"` | — | Parágrafo: `lines` linhas, a última mais curta. Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a descrição das colunas reais (cabeçalho e largura). Abaixo do `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a `DataTable`. É contêiner de consulta: a largura vem do pai (num pai que encolhe ao conteúdo, dê largura a ele). Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. Cartão: título (com avatar, se pedido) e `lines` linhas de texto. Avatar: o círculo de 40px. Métrica: o rótulo e o valor, na caixa da `Metric` real (as mesmas linhas de texto), para o número chegar sem deslocar a grade. Liga a variação e o gráfico que a métrica real mostra. Formulário: `fields` pares de rótulo e campo, na grade do `FormBuilder`, e a linha de ações no fim. O campo tem a altura do campo real na densidade da subárvore. |
| `animation` | `"pulse" \| "shimmer"` | `"pulse"` | Como o bloco se move enquanto carrega: `pulse` (a opacidade vai e volta) ou `shimmer` (um brilho atravessa o bloco). Aceita padrão pelo `KitDefaults` (chave `Skeleton`). Padrão: `"pulse"`. |
| `count` | `number` | — | Quantos blocos iguais desenhar, um depois do outro, como irmãos (o contêiner de fora dá o espaço entre eles): seis cartões de uma grade, oito linhas de uma lista própria. Padrão: 1. |
| `classNames` | `ClassNames<SkeletonPart>` | — | Classes por parte: `block` é cada forma que pulsa (as do preset e o próprio bloco simples). `className` é a região (no bloco simples, o próprio bloco). |
| `loading` | `boolean` | — | `false` desenha só os `children`, sem a região que anuncia "Carregando"; `true` (padrão) desenha o preset no lugar deles. Com `children`, o esqueleto vira o envoltório do conteúdo: `loading={query.isPending}`. |
| `lines` | `number` | — | Quantidade de linhas do parágrafo. Padrão: 3. Linhas de texto sob o título. Padrão: 3. |
| `cardBelow` | `false \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`; aceita padrão pelo `KitDefaults` (chave `Skeleton`). |
| `rows` | `number` | — | Linhas abaixo do cabeçalho. Padrão: 5. Quantidade de itens. Padrão: 4. |
| `columns` | `number \| readonly SkeletonColumn[]` | — | Quantidade de colunas ou a descrição das colunas reais (cabeçalho e largura), para o esqueleto ter a forma da tabela. Padrão: 4. Campos por linha a partir de `md` (768px da tela ou, num escopo de contêiner como a `Drawer`, dele); abaixo, um por linha, como a grade do `FormBuilder`. Padrão: 1. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a altura da linha real; os cartões do contêiner estreito usam o mesmo degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS. Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. |
| `avatar` | `boolean` | `false` | Círculo de avatar à esquerda de cada item. Padrão: `false`. Círculo de avatar ao lado do título. Padrão: `false`. |
| `delta` | `boolean` | `false` | Guarda o lugar do selo de variação (`delta` da `Metric`). Padrão: `false`. |
| `sparkline` | `boolean` | `false` | Guarda o lugar do gráfico de tendência (`sparkline` da `Metric`). Padrão: `false`. |
| `size` | `"md" \| "lg"` | `"md"` | O tamanho do valor, o mesmo `size` da `Metric`. Padrão: `"md"`. |
| `layout` | `"label-first" \| "value-first"` | `"label-first"` | A ordem visual, o mesmo `layout` da `Metric`. Padrão: `"label-first"`. |
| `fields` | `number` | — | Quantidade de campos. Padrão: 3. |
| `actions` | `number` | — | Botões na linha de ações, à direita; `0` tira a linha. Padrão: 1. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-preset` (`"text" | "table" | "list" | "card" | "avatar" | "metric" | "form"`): O preset em vigor (`preset`); o bloco simples não o tem.
  - `data-card-below` (`"sm" | "md" | "lg" | "xl" | "none"`): Preset `table`: o corte do modo cartão (`cardBelow`; `none` com `false`), que a variante `table-card:` lê.
- `classNames.block`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SkeletonColumn](https://geminexus.github.io/Reactify/api/tipos/SkeletonColumn.md), [SkeletonPart](https://geminexus.github.io/Reactify/api/tipos/SkeletonPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Skeleton.json](https://geminexus.github.io/Reactify/api/Skeleton.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
