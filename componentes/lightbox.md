# Lightbox

A imagem em tela cheia sobre o fundo escuro: uma foto ampliada, ou a galeria com setas, gesto, contador e legenda.

```tsx
import { Lightbox, LightboxGroup } from "@geminexus/reactify";
```

## API

### Lightbox

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o X, Esc, o clique fora da imagem). |
| `onIndexChange` | `(index: number) => void` | Chamado com a posição da imagem à vista (setas, gesto, teclado). |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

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

### LightboxGroup

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | O conteúdo com as imagens (`<Image zoom />`), em qualquer profundidade. |
| `className` | `string` | — | Classes do painel de tela cheia. |
| `classNames` | `ClassNames<LightboxPart>` | — | Classes por parte (`lightboxParts`); somam às do kit. |
| `label` | `string` | — | Nome acessível da galeria ("Fotos da mochila de lona"). Sem ele, vale o das mensagens ("Imagem ampliada"). |
| `loop` | `boolean` | `false` | Depois da última imagem, a seta volta à primeira (e o contrário). Padrão `false`. |

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.backdrop`
- `classNames.counter`
- `classNames.caption`
- `classNames.header`
- `classNames.image`
- `classNames.close`
- `classNames.slide`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [LightboxPart](https://geminexus.github.io/Reactify/api/tipos/LightboxPart.md).

## Guia

### Props

#### Uma imagem só

Para ampliar uma foto, basta o `zoom` na `Image`: clicar (ou Enter nela) abre a imagem em tela cheia, sem estado no app. `zoomSrc` é a versão em alta que a galeria abre (a página carrega só a miniatura) e `caption`, a legenda. Com uma imagem, não há setas nem contador.

```tsx title="uma-imagem.tsx"
import { Image } from "@geminexus/reactify";

import { backpackPhotos } from "./fotos";

const photo = backpackPhotos[2]!;

function SinglePhoto() {
  return (
    <figure className="m-0 flex w-full max-w-sm flex-col gap-2">
      {/* Fora de um grupo, `zoom` amplia só esta imagem: sem setas nem contador. */}
      <Image
        src={photo.thumb}
        zoomSrc={photo.src}
        alt={photo.alt}
        caption={photo.caption}
        aspect="video"
        rounded="xl"
        zoom
      />
      <figcaption className="text-meta text-muted-foreground">
        {photo.caption}. Clique na foto para ampliar.
      </figcaption>
    </figure>
  );
}
```

```ts title="fotos.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto; a miniatura e a original são arquivos
// diferentes (`thumb` e `src`).
const picture = (background: string, shape: string, width = 960, height = 540) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="${width}" height="${height}"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  /** A miniatura da grade. */
  thumb: string;
  /** A foto em alta, que a galeria abre. */
  src: string;
  alt: string;
  caption: string;
}

const drawings: Array<Omit<Photo, "thumb" | "src"> & { background: string; shape: string }> = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    caption: "Lona encerada, 22 litros",
    background: "#DCE7F3",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/>',
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    caption: "Bolso lateral para garrafa de até 750 ml",
    background: "#EFE3D3",
    shape:
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#9FB8D3"/>',
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    caption: "Compartimento acolchoado para notebook de 15 polegadas",
    background: "#E8DFD3",
    shape:
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/>',
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    caption: "Alças e costas acolchoadas",
    background: "#DDEBDD",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/>',
  },
];

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = drawings.map(({ background, shape, ...photo }) => ({
  ...photo,
  thumb: picture(background, shape, 480, 270),
  src: picture(background, shape, 1920, 1080),
}));
```

#### Abrir por botão e lembrar a posição

`trigger` é o elemento que abre a galeria; o foco volta a ele ao fechar. `index` e `onIndexChange` deixam a foto à vista com o app (também há `defaultIndex`), e `open` com `onOpenChange` controla a abertura. Com `loop`, a seta da última foto volta à primeira.

```tsx title="abrir-por-botao.tsx"
import { useState } from "react";
import { Button, Lightbox } from "@geminexus/reactify";
import { ImagesIcon } from "lucide-react";

import { backpackPhotos } from "./fotos";

function OpenByButton() {
  // A foto à vista é do app: a galeria reabre onde a pessoa parou.
  const [index, setIndex] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Lightbox
        label="Fotos da mochila de lona"
        items={backpackPhotos}
        index={index}
        onIndexChange={setIndex}
        // Depois da última, a seta volta à primeira.
        loop
        trigger={
          <Button variant="outlined" prependIcon={<ImagesIcon aria-hidden />}>
            Ver as {backpackPhotos.length} fotos
          </Button>
        }
      />
      <p className="m-0 text-meta text-muted-foreground">
        Última foto vista: {index + 1} de {backpackPhotos.length} ({backpackPhotos[index]?.caption})
      </p>
    </div>
  );
}
```

```ts title="fotos.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto; a miniatura e a original são arquivos
// diferentes (`thumb` e `src`).
const picture = (background: string, shape: string, width = 960, height = 540) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="${width}" height="${height}"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  /** A miniatura da grade. */
  thumb: string;
  /** A foto em alta, que a galeria abre. */
  src: string;
  alt: string;
  caption: string;
}

const drawings: Array<Omit<Photo, "thumb" | "src"> & { background: string; shape: string }> = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    caption: "Lona encerada, 22 litros",
    background: "#DCE7F3",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/>',
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    caption: "Bolso lateral para garrafa de até 750 ml",
    background: "#EFE3D3",
    shape:
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#9FB8D3"/>',
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    caption: "Compartimento acolchoado para notebook de 15 polegadas",
    background: "#E8DFD3",
    shape:
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/>',
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    caption: "Alças e costas acolchoadas",
    background: "#DDEBDD",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/>',
  },
];

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = drawings.map(({ background, shape, ...photo }) => ({
  ...photo,
  thumb: picture(background, shape, 480, 270),
  src: picture(background, shape, 1920, 1080),
}));
```

### Exemplos

#### Galeria de fotos do produto

O `LightboxGroup` liga todas as `Image` com `zoom` de dentro numa galeria só, na ordem em que aparecem na página, e não desenha nada em volta: o layout das miniaturas é seu (aqui, uma `Grid`). Clique numa foto: a galeria abre nela, e as setas, o gesto de arrastar e ← → passam pelas outras.

```tsx title="galeria-de-produto.tsx"
import { Grid, Image, LightboxGroup } from "@geminexus/reactify";

import { backpackPhotos } from "./fotos";

function ProductGallery() {
  return (
    // O grupo liga as imagens com `zoom` numa galeria só, na ordem da página.
    // Sem `open` nem `useState`: clicar numa foto abre a galeria nela.
    <LightboxGroup label="Fotos da mochila de lona">
      <Grid minItemWidth="9rem" gap="sm" className="w-full max-w-xl">
        {backpackPhotos.map((photo) => (
          <Image
            key={photo.id}
            // A grade carrega a miniatura; a galeria abre a foto em alta.
            src={photo.thumb}
            zoomSrc={photo.src}
            alt={photo.alt}
            caption={photo.caption}
            aspect="photo"
            rounded="lg"
            zoom
          />
        ))}
      </Grid>
    </LightboxGroup>
  );
}
```

```ts title="fotos.ts"
// Ilustrações em SVG (data URI), para o exemplo não depender de rede.
// No app, cada `src` é a URL da foto; a miniatura e a original são arquivos
// diferentes (`thumb` e `src`).
const picture = (background: string, shape: string, width = 960, height = 540) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="${width}" height="${height}"><rect width="960" height="540" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Photo {
  id: string;
  /** A miniatura da grade. */
  thumb: string;
  /** A foto em alta, que a galeria abre. */
  src: string;
  alt: string;
  caption: string;
}

const drawings: Array<Omit<Photo, "thumb" | "src"> & { background: string; shape: string }> = [
  {
    id: "frente",
    alt: "Mochila de lona verde, vista de frente",
    caption: "Lona encerada, 22 litros",
    background: "#DCE7F3",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#4F7F52"/><rect x="400" y="260" width="160" height="110" rx="16" fill="#3F6842"/><path d="M420 110V84a60 60 0 0 1 120 0v26" fill="none" stroke="#3F6842" stroke-width="18"/>',
  },
  {
    id: "lado",
    alt: "Mochila de lado, com o bolso da garrafa",
    caption: "Bolso lateral para garrafa de até 750 ml",
    background: "#EFE3D3",
    shape:
      '<rect x="400" y="110" width="160" height="320" rx="44" fill="#4F7F52"/><rect x="540" y="280" width="52" height="120" rx="14" fill="#3F6842"/><rect x="552" y="230" width="28" height="80" rx="10" fill="#9FB8D3"/>',
  },
  {
    id: "aberta",
    alt: "Mochila aberta, com um notebook no compartimento",
    caption: "Compartimento acolchoado para notebook de 15 polegadas",
    background: "#E8DFD3",
    shape:
      '<path d="M340 200h280l-24 230H364z" fill="#4F7F52"/><rect x="390" y="130" width="180" height="130" rx="10" fill="#2F3B4A"/><rect x="402" y="142" width="156" height="100" rx="4" fill="#9FB8D3"/>',
  },
  {
    id: "costas",
    alt: "Costas da mochila, com as alças acolchoadas",
    caption: "Alças e costas acolchoadas",
    background: "#DDEBDD",
    shape:
      '<rect x="360" y="110" width="240" height="320" rx="48" fill="#3F6842"/><path d="M410 130c-30 90-30 200 0 290M550 130c30 90 30 200 0 290" fill="none" stroke="#6E9A70" stroke-width="30" stroke-linecap="round"/>',
  },
];

/** As fotos da mochila, na ordem da galeria. */
export const backpackPhotos: Photo[] = drawings.map(({ background, shape, ...photo }) => ({
  ...photo,
  thumb: picture(background, shape, 480, 270),
  src: picture(background, shape, 1920, 1080),
}));
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `←` `→` | Foto anterior e próxima, com o foco em qualquer ponto da galeria. |
| `Home` `End` | Primeira e última foto. |
| `Esc` | Fecha a galeria e devolve o foco a quem a abriu. |
| `Enter` | Na `Image` com `zoom`, abre a imagem ampliada. |

- A galeria é um diálogo com nome (`label`, ou “Imagem ampliada”): o foco fica preso nela e volta à miniatura ou ao botão ao fechar.
- A posição (“2 de 4”) é anunciada ao leitor de tela a cada troca; cada foto é lida pelo `alt`, e a legenda fica sob ela.
- O botão que cobre a `Image` com `zoom` se chama “Ampliar: ” mais o `alt`.
- Fecha no X, no Esc e no clique fora da imagem. A entrada e a troca seguem o movimento reduzido.

## Quando usar e quando não usar

Use quando a pessoa precisa ver a imagem maior do que a página comporta: fotos de produto, comprovantes, anexos.

- Para passar fotos sem sair da página, use o **Carousel**.
- Para conteúdo que não é imagem (um formulário, um detalhe), use o **Dialog**.

## Veja também

- [Image](https://geminexus.github.io/Reactify/componentes/image.md)
- [Carousel](https://geminexus.github.io/Reactify/componentes/carousel.md)
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md)
