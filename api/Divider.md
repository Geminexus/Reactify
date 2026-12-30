# Divider

Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo
opcional no meio ("ou", "Hoje"). É um separador para o leitor de tela;
com `decorative`, só enfeite.

```tsx
import { Divider } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | Texto ou nó no meio do fio ("ou", "Hoje", um `Chip`). Só no fio horizontal. |
| `labelPosition` | `"start" \| "center" \| "end"` | `"center"` | Onde o rótulo fica no fio. Padrão: `"center"`. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Fio deitado (entre blocos) ou em pé (entre itens de uma linha). Padrão: `"horizontal"`. |
| `line` | `"solid" \| "dashed"` | `"solid"` | O traço: contínuo ou tracejado. Padrão: `"solid"`. |
| `spacing` | `"none" \| "sm" \| "md" \| "lg"` | `"none"` | O espaço em volta do fio (antes e depois, na direção em que ele separa). Padrão: `"none"` (o `gap` do contêiner já dá o espaço). |
| `decorative` | `boolean` | `false` | `true` quando o fio só enfeita: sai da árvore de acessibilidade. Padrão: `false` (é um separador de verdade, que o leitor de tela anuncia). |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<DividerPart>` | — | Classes por parte (`dividerParts`): `line` (cada trecho do fio) e `label`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-orientation` (`"horizontal" | "vertical"`): A direção do fio (`orientation`).
- `classNames.line`
- `classNames.label`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DividerPart](https://geminexus.github.io/Reactify/api/tipos/DividerPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Divider.json](https://geminexus.github.io/Reactify/api/Divider.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
