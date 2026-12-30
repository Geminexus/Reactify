# Lightbox

Galeria em tela cheia: uma imagem por vez sobre o fundo escuro, com setas,
gesto de arrastar, teclado (← e →, Home e End), contador e legenda. Fecha
no X, no Esc e no clique fora da imagem; o foco fica preso na galeria e
volta a quem a abriu. Com uma imagem só, é o "ampliar": sem setas nem
contador.

Abre por `open` (controlado), por `trigger` ou, sem estado nenhum no app,
por `<Image zoom />` dentro de um `LightboxGroup`. A imagem à vista é o
`index`, também controlado ou não. A galeria é baixada na primeira
abertura: não pesa em quem só desenha as miniaturas.

`loop`, `className` e `classNames` aceitam padrão pelo `KitDefaults`
(chave `Lightbox`).

```tsx
import { Lightbox } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly LightboxItem[]` | — | As imagens da galeria, na ordem. Uma só vira o "ampliar" de uma imagem. |
| `open` | `boolean` | — | Aberto (controlado). |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão `false`. |
| `index` | `number` | — | A imagem à vista, de 0 (controlado). |
| `defaultIndex` | `number` | `0` | A imagem à vista ao abrir (não controlado). Padrão `0`. |
| `trigger` | `TriggerElement` | — | O elemento que abre a galeria (um `Button`, uma miniatura em botão): o `onClick` dele é preservado e o foco volta a ele ao fechar. Para abrir pelas próprias imagens, use `<Image zoom />` dentro de um `LightboxGroup`. |
| `loop` | `boolean` | `false` | Depois da última imagem, a seta volta à primeira (e o contrário). Padrão `false`. |
| `label` | `string` | — | Nome acessível da galeria ("Fotos da mochila de lona"). Sem ele, vale o das mensagens ("Imagem ampliada"). |
| `className` | `string` | — | Classes do painel de tela cheia. |
| `classNames` | `ClassNames<LightboxPart>` | — | Classes por parte (`lightboxParts`); somam às do kit. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o X, Esc, o clique fora da imagem). |
| `onIndexChange` | `(index: number) => void` | Chamado com a posição da imagem à vista (setas, gesto, teclado). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-single`: A galeria tem uma imagem só: sem setas nem contador.
- `classNames.backdrop`
- `classNames.header`
- `classNames.counter`
- `classNames.close`
- `classNames.slide`
  - `data-active`: A imagem à vista.
- `classNames.image`
- `classNames.caption`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [LightboxItem](https://geminexus.github.io/Reactify/api/tipos/LightboxItem.md), [LightboxPart](https://geminexus.github.io/Reactify/api/tipos/LightboxPart.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Lightbox.json](https://geminexus.github.io/Reactify/api/Lightbox.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
