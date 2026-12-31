import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type SyntheticEvent,
} from "react";

import { cn } from "../../../lib/utils";
import { ImageZoomTrigger } from "../../overlay/lightbox/lightbox";
import {
  mergeSlotProps,
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slot,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import {
  roundedClass,
  surfaceProps,
  type KitColor,
  type KitRounded,
} from "../../../foundations/vocabulary";
import {
  imageAspectTables,
  imageFallbackClass,
  imageFallbackIconClass,
  imageFitClass,
  imageImageClass,
  imageRootClass,
  type ImageAspect,
} from "./image.styles";

export type { ImageAspect } from "./image.styles";

/**
 * As partes da Image que aceitam classe em `classNames`: `image` (o `<img>`),
 * `fallback` (a placa de reserva) e `zoom` (o botão que cobre a imagem com
 * `zoom`).
 */
export const imageParts = ["image", "fallback", "zoom"] as const;
export type ImagePart = (typeof imageParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com os nomes
 * dos `data-*` da raiz (`imageStates`).
 */
export interface ImageClassState {
  loading: boolean;
  error: boolean;
}

/** Os atributos `data-*` estáveis da Image (`StateAttribute`). */
export const imageStates = [
  {
    part: "root",
    attr: "data-loading",
    when: "A imagem ainda carrega no cliente (o HTML do servidor não leva o atributo).",
  },
  {
    part: "root",
    attr: "data-error",
    when: "Sem `src`, ou o carregamento falhou: a reserva está à vista.",
  },
] as const satisfies readonly StateAttribute<ImagePart>[];

/** As props da Image que aceitam valor por breakpoint. */
export const imageResponsiveProps = ["aspect"] as const;

type ImgProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt">;

/** As subpeças da Image, para o `slotProps`. */
export interface ImageSlotProps {
  /** O `<img>` (`ref`, `draggable`, `useMap`…). */
  image: ImgProps;
}

/** As variáveis do `fallback` em forma de função. */
export interface ImageFallbackVars {
  /** O `alt` da imagem (`""` quando ela é decorativa). */
  alt: string;
}

export interface ImageProps
  extends
    Omit<ComponentProps<"span">, "children" | "onLoad" | "onError">,
    Pick<
      ComponentProps<"img">,
      | "src"
      | "srcSet"
      | "sizes"
      | "width"
      | "height"
      | "loading"
      | "decoding"
      | "fetchPriority"
      | "crossOrigin"
      | "referrerPolicy"
      | "onLoad"
      | "onError"
    >,
    KitCommonProps {
  /** Obrigatório. `""` quando a imagem é decorativa (o texto ao lado já diz). */
  alt: string;
  /**
   * Largura da imagem, como no `<img>`. Com `height`, dá só a proporção da
   * caixa no `aspect="auto"`: a largura vem do `className` ou do pai.
   */
  width?: ComponentProps<"img">["width"];
  /**
   * Altura da imagem, como no `<img>`. Com `width`, dá só a proporção da
   * caixa no `aspect="auto"`: a altura sai da largura e da proporção.
   */
  height?: ComponentProps<"img">["height"];
  /**
   * Proporção da caixa, reservada antes de carregar: `square` 1:1, `video`
   * 16:9, `photo` 4:3, `portrait` 3:4. Com `auto`, a caixa segue a imagem,
   * ou a proporção de `width` e `height` quando os dois vêm. Aceita valor por
   * breakpoint (`{ base: "square", md: "video" }`).
   *
   * @default "auto"
   */
  aspect?: Responsive<ImageAspect>;
  /**
   * Como a imagem ocupa a caixa: `cover` recorta para preencher, `contain`
   * mostra inteira sobre o fundo da reserva.
   *
   * @default "cover"
   */
  fit?: "cover" | "contain";
  /**
   * Raio. Quem contém a imagem (o `Card`) já recorta.
   *
   * @default "none"
   */
  rounded?: KitRounded;
  /**
   * O que aparece sem `src` ou se a imagem falhar, na caixa da imagem. Padrão:
   * a placa neutra com o ícone `image` do `KitProvider`. Em função, recebe o
   * `alt` e o `renderDefault` (para somar um texto ao ícone). O nome
   * acessível continua o `alt`.
   */
  fallback?: Slot<ImageFallbackVars>;
  /**
   * Cor da placa de reserva: um tom do kit ou uma cor livre, na superfície
   * cheia (`flat`), com o ícone em preto ou branco pelo contraste. Pinta a
   * caixa inteira (a capa de um álbum sem foto). Padrão: a placa neutra.
   */
  fallbackColor?: KitColor;
  /**
   * Ampliar: clicar na imagem (ou Enter nela) a abre em tela cheia, no
   * `Lightbox` do kit, que só é baixado na primeira abertura. Dentro de um
   * `LightboxGroup`, as imagens com `zoom` viram uma galeria só, com setas
   * entre elas. A imagem que falhou não amplia. Padrão `false`.
   *
   * @example
   * <Image src={foto.miniatura} zoomSrc={foto.original} alt={foto.nome} zoom />
   */
  zoom?: boolean;
  /** A imagem que o `zoom` abre (a versão em alta). Sem ela, o próprio `src`. */
  zoomSrc?: string;
  /** Legenda da imagem ampliada (o nome do produto, o crédito da foto). */
  caption?: ReactNode;
  /**
   * Classes por parte (`imageParts`): `image` (o `<img>`) e `fallback` (a
   * placa de reserva). Cada parte aceita texto ou função do estado
   * (`ImageClassState`). A raiz (a caixa) segue no `className`.
   */
  classNames?: ClassNames<ImagePart, ImageClassState>;
  /** Props das subpeças (`ImageSlotProps`): o `<img>` em `image`. */
  slotProps?: SlotProps<ImageSlotProps>;
}

type LoadResult = { key: string; status: "loading" | "loaded" | "error" };

/**
 * Imagem com a caixa reservada antes de carregar (`aspect`), entrada por
 * opacidade e reserva sem `src` ou com erro, no mesmo tamanho. Carrega
 * preguiçosa (`loading="lazy"`, `decoding="async"`): na imagem do topo da
 * página, passe `loading="eager"` e `fetchPriority="high"`.
 *
 * `aspect`, `fit`, `rounded`, `fallback` e `fallbackColor` aceitam padrão
 * pelo `KitDefaults` (chave `Image`), junto de `className`, `classNames` e
 * `slotProps`. O `rounded` da `global` não chega à imagem: o raio de todas
 * vai na chave `Image`.
 *
 * @example
 * <Image src={produto.foto} alt={produto.nome} aspect="square" rounded="xl" />
 */
export function Image(allProps: ImageProps) {
  const props = useKitDefaults("Image", allProps, { aspect: "auto" });
  const {
    src,
    srcSet,
    sizes,
    width,
    height,
    alt,
    aspect = "auto",
    fit = "cover",
    rounded = "none",
    fallback,
    fallbackColor,
    zoom = false,
    zoomSrc,
    caption,
    loading,
    decoding,
    fetchPriority,
    crossOrigin,
    referrerPolicy,
    onLoad,
    onError,
    className,
    classNames,
    slotProps,
    style,
    ...rest
  } = props;
  const imgRef = useRef<HTMLImageElement>(null);
  const hasSource = Boolean(src || srcSet);
  const sourceKey = hasSource ? `${src ?? ""}\n${srcSet ?? ""}` : "";
  const [result, setResult] = useState<LoadResult | null>(null);
  // O resultado vale só para a fonte em que foi lido: trocar o `src` volta ao
  // estado neutro sem efeito de limpeza. O neutro (`pending`) não esconde a
  // imagem: no HTML do servidor ela aparece assim que o navegador a tiver,
  // sem esperar a hidratação.
  const status = !hasSource ? "error" : result?.key === sourceKey ? result.status : "pending";

  const imageLoading = loading ?? slotProps?.image?.loading ?? "lazy";
  // Falso na hidratação (o instantâneo do servidor) e verdadeiro na montagem
  // no cliente. Guardado na primeira renderização: é o modo da montagem.
  const onClient = useSyncExternalStore(subscribeNothing, isClient, isServer);
  const mountedOnClient = useRef(onClient);
  const firstSourceKey = useRef(sourceKey);
  // Só entra suave a imagem que o cliente pediu (montagem depois da
  // hidratação, ou fonte trocada) e que não é `eager`: a do HTML do servidor,
  // que talvez já apareça em parte, e a do topo (LCP) nunca somem.
  const fades =
    imageLoading !== "eager" && (mountedOnClient.current || sourceKey !== firstSourceKey.current);

  // Antes da pintura, o efeito decide: a imagem que ainda carrega fica
  // `loading` (só quando `fades`; senão segue neutra até o `load`); a que já
  // chegou (cache, HTML do servidor) fica `loaded` ou `error`. SVG só com
  // `viewBox` tem `naturalWidth` 0 mesmo carregado: o `decode()` confirma
  // antes de marcar erro.
  useLayoutEffect(() => {
    const node = imgRef.current;
    if (!node) return;
    if (!node.complete) {
      if (fades) setResult({ key: sourceKey, status: "loading" });
      return;
    }
    if (node.naturalWidth > 0) {
      setResult({ key: sourceKey, status: "loaded" });
      return;
    }
    let current = true;
    const settle = (status: LoadResult["status"]) => {
      if (current) setResult({ key: sourceKey, status });
    };
    if (typeof node.decode === "function") {
      node.decode().then(
        () => settle("loaded"),
        () => settle("error"),
      );
    } else settle("error");
    return () => {
      current = false;
    };
    // `fades` só importa na montagem e na troca de fonte, que já mudam a chave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);

  const { ref: slotRef, ...imageSlot } = slotProps?.image ?? {};
  const imageRef = useMemo(
    () => (slotRef ? mergeSlotProps<ImgProps>({ ref: imgRef }, { ref: slotRef }).ref : imgRef),
    [slotRef],
  );
  const aspectClass = useResponsiveClasses(aspect, imageAspectTables, "auto", "Image.aspect");
  const state: ImageClassState = { loading: status === "loading", error: status === "error" };
  const part = (partName: ImagePart) => resolvePartClass(classNames?.[partName], state);
  const ratio = numericRatio(width, height);
  const decorative = alt === "";
  const plate =
    fallbackColor === undefined
      ? undefined
      : surfaceProps("flat", fallbackColor, { interactive: false });

  const handleLoad = (event: SyntheticEvent<HTMLImageElement, Event>) => {
    setResult({ key: sourceKey, status: "loaded" });
    imageSlot.onLoad?.(event);
    onLoad?.(event);
  };
  const handleError = (event: SyntheticEvent<HTMLImageElement, Event>) => {
    setResult({ key: sourceKey, status: "error" });
    imageSlot.onError?.(event);
    onError?.(event);
  };

  return (
    <span
      {...rest}
      data-slot="image"
      data-loading={status === "loading" || undefined}
      data-error={status === "error" || undefined}
      className={cn(imageRootClass, aspectClass, roundedClass(rounded), className)}
      style={
        // Sem medida da imagem, a reserva em `auto` toma a proporção de foto.
        ratio || status === "error"
          ? ({ "--image-ratio": ratio ?? "4 / 3", ...style } as CSSProperties)
          : style
      }
    >
      {status !== "error" ? (
        <img
          {...imageSlot}
          ref={imageRef}
          data-slot="image-image"
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          width={width}
          height={height}
          alt={alt}
          loading={imageLoading}
          decoding={decoding ?? imageSlot.decoding ?? "async"}
          fetchPriority={fetchPriority ?? imageSlot.fetchPriority}
          crossOrigin={crossOrigin ?? imageSlot.crossOrigin}
          referrerPolicy={referrerPolicy ?? imageSlot.referrerPolicy}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(imageImageClass, imageFitClass[fit], imageSlot.className, part("image"))}
        />
      ) : (
        <span
          data-slot="image-fallback"
          role={decorative ? undefined : "img"}
          aria-label={decorative ? undefined : alt}
          aria-hidden={decorative || undefined}
          className={cn(imageFallbackClass, plate?.className, part("fallback"))}
          style={plate?.style}
        >
          {/* O nome vem do `aria-label`: o conteúdo da placa fica fora da leitura. */}
          <span aria-hidden className="contents">
            {renderSlot(fallback, { alt }, () => (
              <span className={imageFallbackIconClass}>
                <KitIcon name="image" />
              </span>
            ))}
          </span>
        </span>
      )}
      {zoom && status !== "error" && (zoomSrc ?? src) && (
        // Por cima da imagem, sem mudar a caixa: é o botão que recebe o foco e o toque.
        <ImageZoomTrigger
          className={part("zoom")}
          item={{
            src: (zoomSrc ?? src) as string,
            alt,
            caption,
            // Os candidatos por largura valem só para a própria imagem.
            ...(zoomSrc === undefined ? { srcSet } : {}),
            // A imagem da página é a miniatura da que abre em alta.
            ...(zoomSrc !== undefined && src ? { thumb: src } : {}),
          }}
        />
      )}
    </span>
  );
}

// O instantâneo de "estou no cliente" para o `useSyncExternalStore`: nada a
// assinar, verdadeiro no cliente e falso no servidor e na hidratação.
function subscribeNothing() {
  return () => {};
}
function isClient() {
  return true;
}
function isServer() {
  return false;
}

// A proporção de `width` e `height` em número (os dois, maiores que zero).
function numericRatio(
  width: ImageProps["width"],
  height: ImageProps["height"],
): string | undefined {
  const w = Number(width);
  const h = Number(height);
  return w > 0 && h > 0 ? `${w} / ${h}` : undefined;
}
