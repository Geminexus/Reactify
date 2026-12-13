# Highlight

O texto com o termo da busca em destaque (`<mark>`), sem diferenciar caixa
nem acento. O texto inteiro segue no DOM, na ordem, para o leitor de tela.
Para outro desenho, use `highlightMatch` de `helpers`. `className` e
`classNames` aceitam padrão pelo `KitDefaults` (chave `Highlight`).

```tsx
import { Highlight } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `text` (obrigatória) | `string` | — | O texto a mostrar. |
| `query` (obrigatória) | `string` | — | O termo a destacar, sem diferenciar caixa nem acento. Vazio: o texto sem marca. |
| `classNames` | `ClassNames<HighlightPart>` | — | Classes por parte (`highlightParts`): `mark`, cada trecho destacado. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.mark`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HighlightPart](https://geminexus.github.io/Reactify/api/tipos/HighlightPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Highlight.json](https://geminexus.github.io/Reactify/api/Highlight.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
