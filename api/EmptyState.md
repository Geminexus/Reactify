# EmptyState

Estado vazio fora de uma busca: o que falta, por quê e a ação que resolve.
É o mesmo desenho do vazio e do erro do `QueryState`, da `List` e da
`DataTable`; a chave `EmptyState` do `KitDefaults` vale para todos.

```tsx
import { EmptyState } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | Ícone ou ilustração acima do título. Decorativo. |
| `title` (obrigatória) | `ReactNode` | — | O que falta ("Nenhum pedido hoje"). `null` não desenha o título. |
| `description` | `ReactNode` | — | Por quê e o que fazer. Vai num `div`: aceita bloco (lista, link). |
| `action` | `EmptyAction` | — | A ação que resolve (uma `ActionConfig` sem `id`): botão, ou link com `href`. |
| `layout` | `EmptyLayout` | — | A forma (`EmptyLayout`): `block` (padrão), o quadro centralizado; `inline`, uma linha apagada no lugar da lista, com o título e a descrição em sequência, o ícone pequeno antes e a ação como link de texto. No `inline`, a moldura e o `headingLevel` não valem. @example <EmptyState layout="inline" title="Nenhuma música neste álbum." /> |
| `frame` | `EmptyFrame` | — | Moldura (`EmptyFrame`). Padrão: `none` dentro de um `Card` (quadro dentro de quadro não), `solid` fora; `dashed` só quando pedida (área de soltar). |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para ele entrar na navegação por títulos; a página 404 do app usa `1`. Sem ele, o título é um `div`. |
| `classNames` | `ClassNames<EmptyStatePart>` | — | Classes por parte (`emptyStateParts`); `content` é a faixa da ação e do conteúdo extra. |
| `slotProps` | `SlotProps<EmptyStateSlotProps>` | — | Props das subpeças (`EmptyStateSlotProps`), somadas às do kit: o botão da ação (`action`: `variant`, `color`, `rounded`, `className`, `classNames`). Numa instância ou em todas, pela chave `EmptyState` do `KitDefaults`. @example <EmptyState title="Nenhum pedido" action={novo} slotProps={{ action: { variant: "tonal" } }} /> |
| `children` | `ReactNode` | — | Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-frame` (`"none" | "solid" | "dashed"`): A moldura em vigor: a prop, o padrão ou a do contexto (sem moldura dentro de um `Card`).
  - `data-layout` (`"block" | "inline"`): A forma do vazio (`layout`).
- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [EmptyLayout](https://geminexus.github.io/Reactify/api/tipos/EmptyLayout.md), [EmptyStatePart](https://geminexus.github.io/Reactify/api/tipos/EmptyStatePart.md), [EmptyStateSlotProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateSlotProps.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/EmptyState.json](https://geminexus.github.io/Reactify/api/EmptyState.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
