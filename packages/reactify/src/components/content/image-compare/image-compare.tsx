import {
  isValidElement,
  useCallback,
  useMemo,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

import { roundedClass, type KitRounded } from "../../../foundations/vocabulary";
import { assignRef } from "../../../lib/assign-ref";
import type { Responsive } from "../../../lib/breakpoints";
import {
  mergeSlotProps,
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { Image, type ImageProps } from "../image/image";
import { imageAspectTables, type ImageAspect } from "../image/image.styles";
import {
  imageCompareAfterClass,
  imageCompareBeforeClass,
  imageCompareDividerClass,
  imageCompareHandleClass,
  imageCompareKnobClass,
  imageCompareKnobFocusClass,
  imageCompareKnobOrientationClass,
  imageCompareLabelClass,
  imageCompareLabelPositionClass,
  imageCompareRootClass,
  imageCompareRootOrientationClass,
  imageCompareTrackClass,
  type ImageCompareOrientation,
} from "./image-compare.styles";
import {
  clampPosition,
  useImageCompareGesture,
  type ImageCompareGesture,
} from "./use-image-compare-gesture";

export type { ImageCompareOrientation } from "./image-compare.styles";

/**
 * As partes da `ImageCompare` que aceitam classe em `classNames`: `before` e
 * `after` (a camada de cada lado), `divider` (o fio), `handle` (a alça que se
 * arrasta) e `label` (o rótulo de cada lado).
 */
export const imageCompareParts = ["before", "after", "divider", "handle", "label"] as const;
export type ImageComparePart = (typeof imageCompareParts)[number];

/** O estado que a função de cada parte em `classNames` recebe (os nomes dos `data-*`). */
export interface ImageCompareClassState {
  dragging: boolean;
  disabled: boolean;
}

/** Os atributos `data-*` estáveis da `ImageCompare`. */
export const imageCompareStates = [
  {
    part: "root",
    attr: "data-orientation",
    values: ["horizontal", "vertical"],
    when: "O sentido em que a divisa anda (`orientation`).",
  },
  { part: "root", attr: "data-dragging", when: "O ponteiro está arrastando a divisa." },
  { part: "root", attr: "data-disabled", when: "A divisa está presa (`disabled`)." },
] as const satisfies readonly StateAttribute<ImageComparePart | "root">[];

/** As props da `ImageCompare` que aceitam valor por breakpoint. */
export const imageCompareResponsiveProps = ["aspect"] as const;

/** Um lado em imagem: o que a `Image` do kit precisa para desenhá-la. */
export interface ImageCompareImage extends Pick<
  ImageProps,
  "src" | "srcSet" | "sizes" | "width" | "height"
> {
  /** Obrigatório: o que a imagem mostra ("Estoque antes da reorganização"). */
  alt: string;
}

/** Um lado da comparação: uma imagem (`{ src, alt }`) ou qualquer conteúdo. */
export type ImageCompareSide = ImageCompareImage | ReactNode;

/** As subpeças do kit que a `ImageCompare` desenha, para o `slotProps`. */
export interface ImageCompareSlotProps {
  /** As duas imagens: `fit`, a reserva (`fallback`, `fallbackColor`) e o carregamento da `Image`. */
  image: Pick<
    ImageProps,
    | "fit"
    | "fallback"
    | "fallbackColor"
    | "loading"
    | "decoding"
    | "fetchPriority"
    | "crossOrigin"
    | "referrerPolicy"
  >;
}

export interface ImageCompareProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className" | "defaultValue">,
    KitCommonProps {
  /** O lado de antes, no início (em cima, na vertical): `{ src, alt }` ou um nó. */
  before: ImageCompareSide;
  /** O lado de depois, no fim (embaixo, na vertical): `{ src, alt }` ou um nó. */
  after: ImageCompareSide;
  /**
   * A posição da divisa, de 0 a 100: quanto do lado de antes está à vista
   * (controlado).
   */
  value?: number | undefined;
  /** A posição inicial da divisa (não controlado). Padrão: `50`. */
  defaultValue?: number | undefined;
  /** A divisa mudou de posição (arrasto, clique, toque ou teclado). */
  onValueChange?: ((value: number) => void) | undefined;
  /**
   * O sentido em que a divisa anda. `horizontal` (padrão): antes no início,
   * depois no fim. `vertical`: antes em cima, depois embaixo.
   */
  orientation?: ImageCompareOrientation | undefined;
  /**
   * A proporção da caixa, como na `Image`: `square`, `video`, `photo`,
   * `portrait` ou `auto` (padrão), que segue o lado de depois. Aceita valor
   * por breakpoint.
   */
  aspect?: Responsive<ImageAspect> | undefined;
  /** O raio da caixa. Padrão: `"none"`. */
  rounded?: KitRounded | undefined;
  /**
   * O rótulo do lado de antes, no canto dele. Padrão: o "Antes" do idioma.
   * `null` ou `false` tira.
   */
  beforeLabel?: ReactNode;
  /**
   * O rótulo do lado de depois, no canto dele. Padrão: o "Depois" do idioma.
   * `null` ou `false` tira.
   */
  afterLabel?: ReactNode;
  /** O nome da alça para o leitor de tela. Padrão: o "Comparar antes e depois" do idioma. */
  label?: string | undefined;
  /** Prende a divisa onde está: sem arrasto, sem teclado, fora do Tab. */
  disabled?: boolean | undefined;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`imageCompareParts`); a função recebe o estado. */
  classNames?: ClassNames<ImageComparePart, ImageCompareClassState> | undefined;
  /** Props das subpeças do kit (`ImageCompareSlotProps`): as duas imagens em `image`. */
  slotProps?: SlotProps<ImageCompareSlotProps> | undefined;
}

// O lado é uma imagem (`{ src, alt }`) e não um nó do React?
function isImageSide(side: ImageCompareSide): side is ImageCompareImage {
  return (
    typeof side === "object" &&
    side !== null &&
    !isValidElement(side) &&
    !Array.isArray(side) &&
    ("src" in side || "srcSet" in side || "alt" in side)
  );
}

/**
 * A comparação antes e depois: dois conteúdos sobrepostos e uma divisa que
 * revela um ou outro. A divisa segue o ponteiro (na alça ou em qualquer ponto
 * da caixa), o toque e o teclado; o toque que cruza o sentido dela continua
 * rolando a página. A alça é um `slider`: setas andam de 1 em 1 (com Shift,
 * ou PageUp e PageDown, de 10 em 10), Home e End vão às pontas.
 *
 * Cada lado é uma imagem (`{ src, alt }`, desenhada pela `Image` do kit, com
 * a reserva e a entrada dela) ou qualquer nó. A caixa tem o tamanho do lado
 * de depois, ou a proporção do `aspect`.
 *
 * @example
 * <ImageCompare
 *   before={{ src: "/fotos/estoque-antes.jpg", alt: "Estoque antes da reorganização" }}
 *   after={{ src: "/fotos/estoque-depois.jpg", alt: "Estoque depois da reorganização" }}
 * />
 */
export function ImageCompare(allProps: ImageCompareProps) {
  const {
    before,
    after,
    value: valueProp,
    defaultValue = 50,
    onValueChange,
    orientation = "horizontal",
    aspect = "auto",
    rounded = "none",
    beforeLabel,
    afterLabel,
    label,
    disabled = false,
    className,
    classNames,
    slotProps,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture,
    onMouseDown,
    ref,
    ...rest
  } = useKitDefaults("ImageCompare", allProps, { aspect: "auto" });
  const { messages } = useKit();
  const [value, setValue] = usePosition(valueProp, defaultValue, onValueChange);
  const rootRef = useRef<HTMLDivElement | null>(null);
  // O nó da raiz, para a peça medir a caixa e para o `ref` de quem usa.
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );
  const handleRef = useRef<HTMLDivElement>(null);
  const gesture = useImageCompareGesture({
    rootRef,
    handleRef,
    vertical: orientation === "vertical",
    disabled,
    value,
    setValue,
    user: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onMouseDown,
    },
  });
  const state: ImageCompareClassState = { dragging: gesture.dragging, disabled };
  const part = (name: ImageComparePart) => resolvePartClass(classNames?.[name], state);
  // Só o lado em nó precisa da proporção na camada: a `Image` já guarda a dela.
  const nodeAspectClass = useResponsiveClasses(
    aspect,
    imageAspectTables,
    "auto",
    "ImageCompare.aspect",
  );
  const fixedAspect = aspect !== "auto";
  const imageSlot = slotProps?.image;
  // Os dois lados só são refeitos quando mudam: arrastar a divisa não
  // renderiza as imagens de novo.
  const afterContent = useMemo(
    () =>
      isImageSide(after) ? (
        <Image {...sideImageProps(after, "after", imageSlot)} aspect={aspect} className="w-full" />
      ) : fixedAspect ? (
        <div className="absolute inset-0 *:size-full">{after}</div>
      ) : (
        after
      ),
    [after, aspect, fixedAspect, imageSlot],
  );
  const beforeContent = useMemo(
    () =>
      isImageSide(before) ? (
        <Image {...sideImageProps(before, "before", imageSlot)} className="size-full" />
      ) : (
        <div className="size-full *:size-full">{before}</div>
      ),
    [before, imageSlot],
  );
  const labelClass = cn(imageCompareLabelClass, part("label"));
  const labelPosition = imageCompareLabelPositionClass[orientation];

  return (
    <div
      {...rest}
      {...gesture.root}
      ref={setRoot}
      data-slot="image-compare"
      data-orientation={orientation}
      data-dragging={gesture.dragging || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        imageCompareRootClass,
        imageCompareRootOrientationClass[orientation],
        roundedClass(rounded),
        className,
      )}
      style={{ "--image-compare-position": `${value}%`, ...style } as CSSProperties}
    >
      <div
        data-slot="image-compare-after"
        className={cn(
          imageCompareAfterClass,
          !isImageSide(after) && fixedAspect && nodeAspectClass,
          part("after"),
        )}
      >
        {afterContent}
        <SideLabel className={cn(labelClass, labelPosition.after)}>
          {afterLabel === undefined ? messages.imageCompareAfter : afterLabel}
        </SideLabel>
      </div>
      <div
        data-slot="image-compare-before"
        className={cn(imageCompareBeforeClass[orientation], part("before"))}
      >
        {beforeContent}
        <SideLabel className={cn(labelClass, labelPosition.before)}>
          {beforeLabel === undefined ? messages.imageCompareBefore : beforeLabel}
        </SideLabel>
      </div>
      {/* A trilha da divisa: anda com a posição, sem tomar o ponteiro da caixa. */}
      <div className={imageCompareTrackClass[orientation]}>
        <span
          aria-hidden
          data-slot="image-compare-divider"
          className={cn(imageCompareDividerClass[orientation], part("divider"))}
        />
        <CompareHandle
          handleRef={handleRef}
          orientation={orientation}
          value={value}
          label={label ?? messages.imageCompare}
          valueText={messages.imageCompareValue(Math.round(value))}
          disabled={disabled}
          gesture={gesture}
          className={part("handle")}
        />
      </div>
    </div>
  );
}

// A posição da divisa, controlada ou não, sempre dentro da faixa.
function usePosition(
  valueProp: number | undefined,
  defaultValue: number,
  onValueChange: ((value: number) => void) | undefined,
): [number, (value: number) => void] {
  const [raw, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "ImageCompare.value",
  });
  if (!Number.isFinite(raw) || raw < 0 || raw > 100) {
    warnOnce(
      `ImageCompare: \`value\` é a posição da divisa de 0 a 100; chegou ${String(raw)}. Passe um número nessa faixa (50 deixa a divisa no meio).`,
    );
  }
  return [Number.isFinite(raw) ? clampPosition(raw) : 50, setValue];
}

// O rótulo de um lado; `null` e `false` tiram.
function SideLabel({ className, children }: { className: string; children: ReactNode }) {
  if (children === null || children === false) return null;
  return (
    <span data-slot="image-compare-label" className={className}>
      {children}
    </span>
  );
}

interface CompareHandleProps {
  handleRef: RefObject<HTMLDivElement | null>;
  orientation: ImageCompareOrientation;
  value: number;
  label: string;
  valueText: string;
  disabled: boolean;
  gesture: ImageCompareGesture;
  className: string | undefined;
}

// A alça: o `slider` que o teclado move, com as duas setas do arrasto.
function CompareHandle(props: CompareHandleProps) {
  const { handleRef, orientation, value, label, valueText, disabled, gesture, className } = props;
  const vertical = orientation === "vertical";
  const iconClass = vertical ? "-my-0.5" : "-mx-0.5";
  return (
    <div
      ref={handleRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-valuetext={valueText}
      aria-disabled={disabled || undefined}
      data-slot="image-compare-handle"
      {...gesture.handle}
      className={cn(imageCompareHandleClass[orientation], className)}
    >
      <span
        className={cn(
          imageCompareKnobClass,
          imageCompareKnobOrientationClass[orientation],
          !gesture.pointerFocus && imageCompareKnobFocusClass,
        )}
      >
        <KitIcon name={vertical ? "scrollUp" : "prev"} className={iconClass} />
        <KitIcon name={vertical ? "scrollDown" : "next"} className={iconClass} />
      </span>
    </div>
  );
}

// As props da `Image` de um lado: a fonte e o `alt` dele, mais o que o
// `slotProps.image` pede para as duas. A imagem não sai arrastada como arquivo.
function sideImageProps(
  side: ImageCompareImage,
  name: "before" | "after",
  slot: ImageCompareSlotProps["image"] | undefined,
): ImageProps {
  if (typeof side.alt !== "string") {
    warnOnce(
      `ImageCompare: \`${name}.alt\` é obrigatório: diga o que a imagem mostra ("Estoque antes da reorganização"), para quem não a vê comparar pelos nomes.`,
    );
  }
  return {
    ...mergeSlotProps<ImageCompareSlotProps["image"]>({}, slot),
    src: side.src,
    srcSet: side.srcSet,
    sizes: side.sizes,
    width: side.width,
    height: side.height,
    alt: typeof side.alt === "string" ? side.alt : "",
    slotProps: { image: { draggable: false } },
  };
}
