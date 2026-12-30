# Kbd

Tecla ou atalho de teclado, como a pessoa o vê no teclado dela. Com
`keys`, o atalho é o mesmo texto do `useShortcut` e se adapta ao sistema
(⌘K no Mac, Ctrl K no resto); os símbolos levam o nome por extenso para o
leitor de tela. Com `children`, é uma tecla escrita à mão.

```tsx
import { Kbd } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `keys` | `string` | — | O atalho, no mesmo texto do `useShortcut`: `"mod+k"`, `"shift+?"`, `"escape"`. `mod` aparece como ⌘ no Mac e Ctrl no resto. Alternativa a `children`. |
| `children` | `ReactNode` | — | O texto de uma tecla só, escrito à mão (`<Kbd>Esc</Kbd>`). Alternativa a `keys`. |
| `size` | `"sm" \| "md"` | `"md"` | O tamanho da tecla. Padrão: `"md"`. |
| `separator` | `ReactNode` | — | O que vai entre as teclas de `keys` (um "+", por exemplo). Padrão: nada, só o espaço. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<KbdPart>` | — | Classes por parte (`kbdParts`): `key` (cada tecla) e `separator`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.key`
- `classNames.separator`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KbdPart](https://geminexus.github.io/Reactify/api/tipos/KbdPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Kbd.json](https://geminexus.github.io/Reactify/api/Kbd.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
