import {
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/** As partes do `Rating` que aceitam classe em `classNames`. */
export const ratingParts = ["item", "icon", "fill"] as const;
export type RatingPart = (typeof ratingParts)[number];

/** Os atributos `data-*` estáveis do `Rating`. */
export const ratingStates = [
  { part: "root", attr: "data-readonly", when: "Só mostra a nota (`readonly`)." },
  { part: "root", attr: "data-disabled", when: "Desabilitado (`disabled`)." },
  { part: "item", attr: "data-filled", when: "A estrela está cheia (até a nota, ou até o hover)." },
] as const satisfies readonly StateAttribute<RatingPart | "root">[];

export interface RatingProps
  extends
    Omit<ComponentPropsWithRef<"div">, "onChange" | "defaultValue" | "color" | "className">,
    KitCommonProps {
  /** A nota, controlada pelo app. Use com `onValueChange`. No `readonly` aceita fração (4.5). */
  value?: number | undefined;
  /** A nota de início, sem controlar. Padrão: 0 (nenhuma). */
  defaultValue?: number | undefined;
  /** Recebe a nota escolhida; clicar de novo na mesma estrela limpa (0). */
  onValueChange?: ((value: number) => void) | undefined;
  /** Quantas estrelas. Padrão: 5. */
  max?: number | undefined;
  /**
   * Só mostra a nota, sem escolher: a média de um produto, a nota de um
   * depoimento. A fração aparece (4.5 enche metade da quinta estrela).
   */
  readonly?: boolean | undefined;
  /** Não aceita escolha. */
  disabled?: boolean | undefined;
  /** O nome do grupo ("Avalie a entrega"). Sem ele, o leitor de tela ouve só a nota. */
  label?: string | undefined;
  /** O tamanho da estrela. Padrão: `"md"`. */
  size?: "sm" | "md" | "lg" | undefined;
  /** Um tom do kit ou uma cor CSS. Padrão: `"warning"` (o âmbar das estrelas). */
  color?: KitColor | undefined;
  /** O `name` do campo, para enviar a nota num formulário nativo. */
  name?: string | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`ratingParts`). */
  classNames?: ClassNames<RatingPart> | undefined;
}

const sizeClasses = {
  sm: "[&_svg]:size-4",
  md: "[&_svg]:size-5",
  lg: "[&_svg]:size-7",
} as const;

/**
 * Nota em estrelas. Por padrão a pessoa escolhe: é um grupo de opções (uma
 * parada de Tab, setas para mudar, clicar de novo na mesma estrela limpa),
 * controlado (`value` + `onValueChange`) ou não (`defaultValue`). Com
 * `readonly`, só mostra a nota, com fração, como uma imagem com o texto
 * "4,5 de 5".
 *
 * @example
 * <Rating label="Avalie a entrega" onValueChange={setScore} />
 */
export function Rating(props: RatingProps) {
  const {
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    max: maxProp = 5,
    readonly = false,
    disabled = false,
    label,
    size = "md",
    color = "warning",
    name,
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("Rating", props);
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const max = Number.isInteger(maxProp) && maxProp >= 1 ? maxProp : 5;
  if (max !== maxProp) {
    warnOnce(
      `Rating: \`max\` deve ser um inteiro a partir de 1 (recebeu ${String(maxProp)}). Usando 5.`,
    );
  }
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "Rating.value",
  });
  const [hover, setHover] = useState<number | null>(null);
  const score = Math.min(max, Math.max(0, value));
  const shown = !readonly && !disabled && hover !== null ? hover : score;
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  const vars = {
    ...style,
    // O âmbar das estrelas: o sólido do tom de atenção puxado para o texto
    // dele, para a estrela cheia aparecer sobre o fundo claro e o escuro.
    "--rating-color":
      color === "warning"
        ? "color-mix(in oklch, var(--state-warning-solid) 78%, var(--state-warning-foreground))"
        : isKitTone(color)
          ? `var(--${progressToneTokens[color]})`
          : color,
  } as CSSProperties;
  const root = cn(
    "inline-flex items-center text-(--rating-color)",
    sizeClasses[size],
    disabled && "opacity-50",
    className,
  );
  // Cada estrela: o contorno apagado embaixo e, por cima, a parte cheia
  // recortada na fração (`--rating-fill`, de 0 a 1).
  const star = (position: number) => {
    const fill = Math.min(1, Math.max(0, shown - (position - 1)));
    return (
      <span
        data-slot="rating-icon"
        className={cn("relative inline-flex", classNames?.icon)}
        style={{ "--rating-fill": fill } as CSSProperties}
      >
        <KitIcon name="star" className="text-muted-foreground/45" />
        <KitIcon
          name="star"
          data-slot="rating-fill"
          className={cn(
            "absolute inset-0 [clip-path:inset(0_calc((1-var(--rating-fill))*100%)_0_0)] [&_svg]:fill-current",
            classNames?.fill,
          )}
        />
      </span>
    );
  };
  if (readonly) {
    const text = messages.ratingValue(formatNumber("decimal", score) ?? String(score), max);
    return (
      <div
        {...rest}
        role="img"
        aria-label={label === undefined ? text : `${label}: ${text}`}
        data-slot="rating"
        data-readonly
        className={root}
        style={vars}
      >
        {stars.map((position) => (
          <span
            key={position}
            data-slot="rating-item"
            data-filled={position <= Math.ceil(score) || undefined}
            className={cn("inline-flex p-1", classNames?.item)}
          >
            {star(position)}
          </span>
        ))}
      </div>
    );
  }
  const whole = Math.round(score);
  const choose = (next: number) => {
    if (disabled) return;
    setValue(next === whole ? 0 : next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    rest.onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    const step =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? -1
          : 0;
    const next =
      event.key === "Home"
        ? 1
        : event.key === "End"
          ? max
          : Math.min(max, Math.max(0, whole + step));
    if (step === 0 && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    setValue(next);
    // O foco acompanha a estrela escolhida (a única parada de Tab do grupo).
    const target = event.currentTarget.querySelector<HTMLElement>(
      `[data-rating-position="${Math.max(1, next)}"]`,
    );
    target?.focus();
  };
  return (
    <div
      {...rest}
      role="radiogroup"
      aria-label={label ?? messages.rating}
      aria-disabled={disabled || undefined}
      data-slot="rating"
      data-disabled={disabled || undefined}
      className={root}
      style={vars}
      onKeyDown={onKeyDown}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        setHover(null);
      }}
    >
      {name !== undefined && <input type="hidden" name={name} value={whole} />}
      {stars.map((position) => (
        <button
          key={position}
          type="button"
          role="radio"
          aria-checked={position === whole}
          aria-label={messages.ratingOption(position)}
          disabled={disabled}
          // Uma parada de Tab: a estrela da nota, ou a primeira sem nota.
          tabIndex={position === Math.max(1, whole) ? 0 : -1}
          data-slot="rating-item"
          data-rating-position={position}
          data-filled={position <= shown || undefined}
          className={cn(
            "inline-flex cursor-pointer rounded-sm p-1 outline-none transition-transform duration-(--duration-fast) focus-visible:focus-outline disabled:cursor-not-allowed motion-safe:hover:scale-110 motion-safe:active:scale-95",
            classNames?.item,
          )}
          onClick={() => choose(position)}
          onPointerEnter={() => setHover(position)}
        >
          {star(position)}
        </button>
      ))}
    </div>
  );
}
