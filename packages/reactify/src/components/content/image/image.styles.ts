import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * O visual da `Image`, só com classes de token. A raiz guarda a proporção (a
 * reserva) e o fundo neutro; a imagem e a placa de reserva a preenchem. As
 * tabelas ficam com as classes inteiras no fonte: o Tailwind só gera o que lê.
 */

/** `square` 1:1 · `video` 16:9 · `photo` 4:3 · `portrait` 3:4 · `auto`: a da própria imagem. */
export type ImageAspect = "auto" | "square" | "video" | "photo" | "portrait";

/**
 * A proporção de cada valor, por breakpoint. O `auto` lê a `--image-ratio`,
 * que a peça põe quando há `width` e `height` (ou na reserva sem eles); sem
 * ela, a caixa segue a imagem.
 */
export const imageAspectTables: ResponsiveTables<ImageAspect> = {
  screen: {
    base: {
      auto: "aspect-(--image-ratio,auto)",
      square: "aspect-square",
      video: "aspect-video",
      photo: "aspect-[4/3]",
      portrait: "aspect-[3/4]",
    },
    sm: {
      auto: "sm:aspect-(--image-ratio,auto)",
      square: "sm:aspect-square",
      video: "sm:aspect-video",
      photo: "sm:aspect-[4/3]",
      portrait: "sm:aspect-[3/4]",
    },
    md: {
      auto: "md:aspect-(--image-ratio,auto)",
      square: "md:aspect-square",
      video: "md:aspect-video",
      photo: "md:aspect-[4/3]",
      portrait: "md:aspect-[3/4]",
    },
    lg: {
      auto: "lg:aspect-(--image-ratio,auto)",
      square: "lg:aspect-square",
      video: "lg:aspect-video",
      photo: "lg:aspect-[4/3]",
      portrait: "lg:aspect-[3/4]",
    },
    xl: {
      auto: "xl:aspect-(--image-ratio,auto)",
      square: "xl:aspect-square",
      video: "xl:aspect-video",
      photo: "xl:aspect-[4/3]",
      portrait: "xl:aspect-[3/4]",
    },
  },
  container: {
    base: {
      auto: "aspect-(--image-ratio,auto)",
      square: "aspect-square",
      video: "aspect-video",
      photo: "aspect-[4/3]",
      portrait: "aspect-[3/4]",
    },
    sm: {
      auto: "@kit-sm:aspect-(--image-ratio,auto)",
      square: "@kit-sm:aspect-square",
      video: "@kit-sm:aspect-video",
      photo: "@kit-sm:aspect-[4/3]",
      portrait: "@kit-sm:aspect-[3/4]",
    },
    md: {
      auto: "@kit-md:aspect-(--image-ratio,auto)",
      square: "@kit-md:aspect-square",
      video: "@kit-md:aspect-video",
      photo: "@kit-md:aspect-[4/3]",
      portrait: "@kit-md:aspect-[3/4]",
    },
    lg: {
      auto: "@kit-lg:aspect-(--image-ratio,auto)",
      square: "@kit-lg:aspect-square",
      video: "@kit-lg:aspect-video",
      photo: "@kit-lg:aspect-[4/3]",
      portrait: "@kit-lg:aspect-[3/4]",
    },
    xl: {
      auto: "@kit-xl:aspect-(--image-ratio,auto)",
      square: "@kit-xl:aspect-square",
      video: "@kit-xl:aspect-video",
      photo: "@kit-xl:aspect-[4/3]",
      portrait: "@kit-xl:aspect-[3/4]",
    },
  },
};

/** A raiz: bloco que recorta no próprio raio, com o fundo da reserva. */
export const imageRootClass = "group/image relative block overflow-hidden bg-muted";

/**
 * A imagem: preenche a caixa, transparente enquanto a raiz tem `data-loading`,
 * e entra por opacidade na duração base, com a
 * curva de entrada (os tokens zeram a duração com movimento reduzido). Só a
 * imagem que ainda carrega no cliente ganha `data-loading`: a do HTML do
 * servidor aparece sem esperar a hidratação.
 */
export const imageImageClass =
  "block size-full transition-opacity duration-(--duration-base) ease-enter group-data-loading/image:opacity-0";

export const imageFitClass = {
  cover: "object-cover",
  contain: "object-contain",
} as const;

/**
 * A placa de reserva: sobre a caixa inteira, em `muted-foreground`, sem
 * respiro: o conteúdo próprio do `fallback` (a arte da capa) usa a caixa
 * toda, no tamanho que ele mesmo diz.
 */
export const imageFallbackClass =
  "absolute inset-0 flex items-center justify-center text-muted-foreground [container-type:size]";

/**
 * O ícone padrão da reserva (e só ele): a 30% do menor lado da caixa (entre
 * 1rem e 2,5rem), com respiro para não encostar na borda.
 */
export const imageFallbackIconClass =
  "flex items-center justify-center p-2 [&_svg]:size-[clamp(1rem,30cqmin,2.5rem)]";
