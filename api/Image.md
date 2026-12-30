# Image

Imagem com a caixa reservada antes de carregar (`aspect`), entrada por
opacidade e reserva sem `src` ou com erro, no mesmo tamanho. Carrega
preguiçosa (`loading="lazy"`, `decoding="async"`): na imagem do topo da
página, passe `loading="eager"` e `fetchPriority="high"`.

`aspect`, `fit`, `rounded`, `fallback` e `fallbackColor` aceitam padrão
pelo `KitDefaults` (chave `Image`), junto de `className`, `classNames` e
`slotProps`. O `rounded` da `global` não chega à imagem: o raio de todas
vai na chave `Image`.

```tsx
import { Image } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `alt` (obrigatória) | `string` | — | Obrigatório. `""` quando a imagem é decorativa (o texto ao lado já diz). |
| `width` | `string \| number` | — | Largura da imagem, como no `<img>`. Com `height`, dá só a proporção da caixa no `aspect="auto"`: a largura vem do `className` ou do pai. |
| `height` | `string \| number` | — | Altura da imagem, como no `<img>`. Com `width`, dá só a proporção da caixa no `aspect="auto"`: a altura sai da largura e da proporção. |
| `aspect` (aceita breakpoint) | `Responsive<ImageAspect>` | `"auto"` | Proporção da caixa, reservada antes de carregar: `square` 1:1, `video` 16:9, `photo` 4:3, `portrait` 3:4. Com `auto`, a caixa segue a imagem, ou a proporção de `width` e `height` quando os dois vêm. Aceita valor por breakpoint (`{ base: "square", md: "video" }`). |
| `fit` | `"cover" \| "contain"` | `"cover"` | Como a imagem ocupa a caixa: `cover` recorta para preencher, `contain` mostra inteira sobre o fundo da reserva. |
| `rounded` | `KitRounded` | `"none"` | Raio. Quem contém a imagem (o `Card`) já recorta. |
| `fallback` | `Slot<ImageFallbackVars>` | — | O que aparece sem `src` ou se a imagem falhar, na caixa da imagem. Padrão: a placa neutra com o ícone `image` do `KitProvider`. Em função, recebe o `alt` e o `renderDefault` (para somar um texto ao ícone). O nome acessível continua o `alt`. |
| `fallbackColor` | `KitColor` | — | Cor da placa de reserva: um tom do kit ou uma cor livre, na superfície cheia (`flat`), com o ícone em preto ou branco pelo contraste. Pinta a caixa inteira (a capa de um álbum sem foto). Padrão: a placa neutra. |
| `zoom` | `boolean` | `false` | Ampliar: clicar na imagem (ou Enter nela) a abre em tela cheia, no `Lightbox` do kit, que só é baixado na primeira abertura. Dentro de um `LightboxGroup`, as imagens com `zoom` viram uma galeria só, com setas entre elas. A imagem que falhou não amplia. Padrão `false`. @example <Image src={foto.miniatura} zoomSrc={foto.original} alt={foto.nome} zoom /> |
| `zoomSrc` | `string` | — | A imagem que o `zoom` abre (a versão em alta). Sem ela, o próprio `src`. |
| `caption` | `ReactNode` | — | Legenda da imagem ampliada (o nome do produto, o crédito da foto). |
| `classNames` | `ClassNames<ImagePart, ImageClassState>` | — | Classes por parte (`imageParts`): `image` (o `<img>`) e `fallback` (a placa de reserva). Cada parte aceita texto ou função do estado (`ImageClassState`). A raiz (a caixa) segue no `className`. |
| `slotProps` | `SlotProps<ImageSlotProps>` | — | Props das subpeças (`ImageSlotProps`): o `<img>` em `image`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-loading`: A imagem ainda carrega no cliente (o HTML do servidor não leva o atributo).
  - `data-error`: Sem `src`, ou o carregamento falhou: a reserva está à vista.
- `classNames.image`
- `classNames.fallback`
- `classNames.zoom`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ImageAspect](https://geminexus.github.io/Reactify/api/tipos/ImageAspect.md), [ImageClassState](https://geminexus.github.io/Reactify/api/tipos/ImageClassState.md), [ImageFallbackVars](https://geminexus.github.io/Reactify/api/tipos/ImageFallbackVars.md), [ImagePart](https://geminexus.github.io/Reactify/api/tipos/ImagePart.md), [ImageSlotProps](https://geminexus.github.io/Reactify/api/tipos/ImageSlotProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Image.json](https://geminexus.github.io/Reactify/api/Image.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
