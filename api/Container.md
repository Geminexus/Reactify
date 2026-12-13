# Container

Contêiner de largura: limita e centra o conteúdo (`contained` até 1152px,
`narrow` até 768px) e, por padrão, dá as calhas laterais do kit. `width`,
`gutters` e `className` aceitam padrão pelo `KitDefaults` (chave
`Container`); o `className` soma ao do padrão. `render` troca a tag.

```tsx
import { Container } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `width` | `ContainerWidth` | `"contained"` | Largura máxima: toda, até `max-w-6xl` ou até `max-w-3xl`. Padrão: `contained`. |
| `gutters` | `boolean` | `true` | Calhas laterais (`--page-gutter`: 16px, 32px a partir de `md`). Padrão: `true`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-width` (`"full" | "contained" | "narrow"`): A largura máxima em vigor (`width`).

Tipos do kit citados: [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Container.json](https://geminexus.github.io/Reactify/api/Container.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
