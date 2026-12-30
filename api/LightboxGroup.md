# LightboxGroup

Liga as imagens de dentro numa galeria só: cada `<Image zoom />` abre o
`Lightbox` nela mesma, e as setas passam pelas outras, na ordem em que
aparecem na página. Não desenha nada em volta: o layout das miniaturas é
do app (uma `Grid`, uma `ScrollRow`).

```tsx
import { LightboxGroup } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | O conteúdo com as imagens (`<Image zoom />`), em qualquer profundidade. |
| `className` | `string` | — | Classes do painel de tela cheia. |
| `classNames` | `ClassNames<LightboxPart>` | — | Classes por parte (`lightboxParts`); somam às do kit. |
| `label` | `string` | — | Nome acessível da galeria ("Fotos da mochila de lona"). Sem ele, vale o das mensagens ("Imagem ampliada"). |
| `loop` | `boolean` | `false` | Depois da última imagem, a seta volta à primeira (e o contrário). Padrão `false`. |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.backdrop`
- `classNames.counter`
- `classNames.caption`
- `classNames.header`
- `classNames.image`
- `classNames.close`
- `classNames.slide`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [LightboxPart](https://geminexus.github.io/Reactify/api/tipos/LightboxPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/LightboxGroup.json](https://geminexus.github.io/Reactify/api/LightboxGroup.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
