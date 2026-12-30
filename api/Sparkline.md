# Sparkline

Gráfico pequeno, sem eixos, para mostrar a tendência de um número: ao lado
de uma métrica, numa célula de tabela, num cartão. Linha, área ou barras,
na largura do contêiner. Com `label`, é uma imagem com o resumo da série
para o leitor de tela; sem ele, é decorativa.

```tsx
import { Sparkline } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `data` (obrigatória) | `readonly number[]` | — | A série, do mais antigo ao mais novo. Valor que não é número finito é pulado. |
| `label` | `string` | — | O que a série mede ("Pedidos nos últimos 7 dias"): o nome que o leitor de tela ouve, seguido do resumo (primeiro, último, mínimo e máximo). Sem ele, o gráfico é decorativo (`aria-hidden`): use quando o número ao lado já diz tudo. |
| `type` | `"line" \| "area" \| "bar"` | `"line"` | O desenho: linha, linha com área preenchida ou barras. Padrão: `"line"`. |
| `color` | `KitColor` | `"primary"` | Um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `smooth` | `boolean` | `true` | Linha arredondada entre os pontos (`true`) ou reta. Padrão: `true`. |
| `height` | `number` | `32` | A altura, em px. A largura é a do contêiner. Padrão: 32. |
| `min` | `number` | — | O piso do eixo. Padrão: o menor valor da série (nas barras, o menor entre ele e 0). |
| `max` | `number` | — | O teto do eixo. Padrão: o maior valor da série. |
| `showLast` | `boolean` | `false` | Marca o último ponto com um disco (linha e área). Padrão: `false`. |
| `format` | `NumberFormat` | `"decimal"` | O formato dos números no resumo lido. Padrão: `"decimal"`. |
| `animate` | `boolean` | `true` | A linha se desenha ao aparecer (320 ms, uma vez). Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<SparklinePart>` | — | Classes por parte (`sparklineParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-type` (`"line" | "area" | "bar"`): O desenho em vigor (`type`).
  - `data-trend` (`"up" | "down" | "flat"`): O último valor comparado ao primeiro.
  - `data-empty`: Menos de dois valores: não há o que desenhar.
- `classNames.chart`
- `classNames.line`
- `classNames.area`
- `classNames.bar`
- `classNames.dot`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [NumberFormat](https://geminexus.github.io/Reactify/api/tipos/NumberFormat.md), [SparklinePart](https://geminexus.github.io/Reactify/api/tipos/SparklinePart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Sparkline.json](https://geminexus.github.io/Reactify/api/Sparkline.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
