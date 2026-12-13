# ExpandableText

Texto longo recolhido em `lines` linhas, com "Ler mais" para abrir por
inteiro ali mesmo (uma biografia, uma descrição). O botão só aparece quando
o texto não cabe; aberto, vira "Ler menos". O botão leva `aria-expanded` e
aponta o texto (`aria-controls`); o texto inteiro fica sempre no DOM para o
leitor de tela. Estado controlado (`expanded` + `onExpandedChange`) ou não
(`defaultExpanded`). Os rótulos vêm das mensagens do kit.

Para cortar sem abrir ali (o texto inteiro em tooltip), use o `TruncatedText`.

```tsx
import { ExpandableText } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | O texto (ou parágrafos, com marcação). |
| `lines` | `number` | `3` | Quantas linhas mostrar recolhido. Padrão: 3. |
| `expanded` | `boolean` | — | Aberto, controlado pelo app. Use com `onExpandedChange`. |
| `defaultExpanded` | `boolean` | `false` | Aberto de início, sem controlar. Padrão: `false`. |
| `moreLabel` | `ReactNode` | — | O rótulo do botão recolhido. Padrão: `messages.readMore`. |
| `lessLabel` | `ReactNode` | — | O rótulo do botão aberto. Padrão: `messages.readLess`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<ExpandableTextPart>` | — | Classes por parte (`expandableTextParts`): `content` (o texto) e `toggle` (o botão). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onExpandedChange` | `(expanded: boolean) => void` | Recebe o novo estado a cada clique em "Ler mais"/"Ler menos". |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-expanded`: O texto inteiro à vista.
  - `data-clipped`: O texto recolhido não cabe nas `lines` (há o que expandir).
- `classNames.content`
- `classNames.toggle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ExpandableTextPart](https://geminexus.github.io/Reactify/api/tipos/ExpandableTextPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ExpandableText.json](https://geminexus.github.io/Reactify/api/ExpandableText.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
