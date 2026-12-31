// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/slider.tsx`,
// gerada pelo `make primitives:sync`; não se edita). O `Slider` é remontado
// aqui (degrau 3 da escada, `remounted` no registro): a estrutura (raiz,
// controle, régua, trecho preenchido e polegares) e as classes de base são as
// da cópia; o kit acrescenta, em elementos de dentro, o nome por polegar, o
// `ref` do input, o balão do valor, as marcas e as `classNames`. O
// `make primitives:check` avisa quando o shadcn mexe neste arquivo: confira
// a remontagem.
import type { ReactNode, Ref } from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import type { ClassNames } from "../lib/customization";
import { cn } from "../lib/utils";

/**
 * Elementos internos do `Slider` que não são peças exportadas: a régua
 * (`track`), o trecho preenchido (`indicator`) e cada polegar (`thumb`).
 */
export const sliderParts = ["track", "indicator", "thumb"] as const;
export type SliderPart = (typeof sliderParts)[number];

/** Marca na régua: o valor onde ela fica e, opcional, o texto embaixo dela. */
export interface SliderMark {
  value: number;
  label?: ReactNode;
}

type SliderProps = SliderPrimitive.Root.Props & {
  /** Um nome acessível por polegar (intervalo: "Mínimo", "Máximo"). */
  thumbLabels?: readonly string[];
  /** `ref` do `<input type="range">` do primeiro polegar (o foco de erro do formulário). */
  inputRef?: Ref<HTMLInputElement>;
  /**
   * Balão com o valor em cima do polegar. `always` fica sempre à vista; `drag`
   * aparece ao arrastar, ao passar o mouse e ao focar pelo teclado.
   */
  showValue?: "always" | "drag";
  formatValue?: (value: number) => string;
  /**
   * O texto do valor para o leitor de tela (`aria-valuetext`), quando o número
   * da régua não é o valor que a pessoa lê (escala não linear, unidade).
   */
  valueText?: (value: number, index: number) => string;
  /** Marcas sob a régua (ao lado dela, na vertical), com o rótulo quando houver. */
  marks?: readonly SliderMark[];
  /** Classes dos elementos internos (`sliderParts`); a raiz segue no `className`. */
  classNames?: ClassNames<SliderPart>;
};

/**
 * As marcas da régua: um traço em cada valor e o rótulo, quando há. Na
 * horizontal ficam embaixo da régua; na vertical, ao lado dela, com a largura
 * do rótulo mais longo reservada.
 */
function SliderMarks({
  marks,
  min,
  span,
  vertical,
}: {
  marks: readonly SliderMark[];
  min: number;
  span: number;
  vertical: boolean;
}) {
  const labelled = marks.filter((mark) => mark.label !== undefined);
  // O polegar se mantém dentro da régua (`thumbAlignment="edge"`): a marca
  // acompanha o centro dele, não a porcentagem crua do comprimento.
  const offset = (percent: number) =>
    `calc(${percent}% + (0.5 - ${percent / 100}) * var(--slider-thumb))`;
  if (vertical) {
    return (
      <div data-slot="slider-marks" aria-hidden className="relative">
        {/* Os rótulos empilhados e invisíveis dão a largura do mais longo. */}
        <span className="invisible grid ps-3 text-meta whitespace-nowrap tabular-nums">
          {labelled.map((mark) => (
            <span key={mark.value} className="[grid-area:1/1]">
              {mark.label}
            </span>
          ))}
        </span>
        {marks.map((mark) => {
          const percent = ((mark.value - min) / span) * 100;
          return (
            <span key={mark.value} className="absolute start-0" style={{ bottom: offset(percent) }}>
              <span className="absolute start-0 top-0 h-px w-1.5 -translate-y-1/2 bg-border" />
              {mark.label !== undefined && (
                <span className="absolute start-3 top-0 -translate-y-1/2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                  {mark.label}
                </span>
              )}
            </span>
          );
        })}
      </div>
    );
  }
  return (
    <div data-slot="slider-marks" aria-hidden className="relative mt-1 h-9">
      {marks.map((mark) => {
        const percent = ((mark.value - min) / span) * 100;
        // Rótulo em 0% ancora à esquerda, em 100% à direita, no meio centraliza.
        const shift = `translateX(-${percent}%)`;
        // Com mais de 3 rótulos, só o primeiro e o último cabem no celular.
        const edge = mark === labelled[0] || mark === labelled[labelled.length - 1];
        return (
          <span key={mark.value} className="absolute top-0" style={{ left: offset(percent) }}>
            <span className="absolute top-0 h-1.5 w-px -translate-x-1/2 bg-border" />
            {mark.label !== undefined && (
              <span
                className={cn(
                  "absolute top-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums",
                  labelled.length > 3 && !edge && "max-md:hidden",
                )}
                style={{ transform: shift }}
              >
                {mark.label}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Quem tem `role="slider"` é o THUMB, não a `Root`. Por isso `aria-label`,
 * `aria-describedby` e `aria-readonly` são desviados do resto das props e entregues ao thumb:
 * espalhados na `Root`, o leitor de tela anuncia "slider, 12" sem dizer de quê,
 * e a proveniência do valor não chega ao controle.
 *
 * Primitivo: régua de valor do Base UI, com marcas (`SliderMark`). Num
 * formulário, prefira o campo `slider` do FormBuilder
 * (`components/form/fields/slider-field`); use o primitivo fora de
 * formulário (zoom, volume).
 */
function Slider({
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-readonly": ariaReadOnly,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  inputRef: forwardedRef,
  showValue,
  formatValue = String,
  valueText,
  marks,
  classNames,
  ...props
}: SliderProps) {
  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max];
  const span = max - min;
  const vertical = props.orientation === "vertical";

  return (
    <SliderPrimitive.Root
      className={cn(
        "[--slider-thumb:--spacing(4)] data-horizontal:w-full data-vertical:h-full",
        // Na vertical, as marcas ficam ao lado da régua, não embaixo.
        "data-vertical:flex data-vertical:w-fit data-vertical:gap-2",
        // O balão em cima do polegar reserva a faixa onde aparece: sem salto de layout.
        showValue && "pt-8",
        className,
      )}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            "relative grow overflow-hidden rounded-full bg-muted select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5",
            classNames?.track,
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className={cn(
              "bg-primary select-none data-horizontal:h-full data-vertical:w-full",
              classNames?.indicator,
            )}
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            aria-label={thumbLabels?.[index] ?? ariaLabel}
            aria-describedby={ariaDescribedBy}
            getAriaValueText={
              valueText ? (_formatted, current, thumb) => valueText(current, thumb) : undefined
            }
            // O Base UI não repassa `aria-readonly` ao `<input type="range">`
            // (o `role="slider"`): a marca vai direto nele.
            inputRef={(input) => {
              // O primeiro polegar entrega o input ao `ref` de fora.
              if (index === 0 && forwardedRef) {
                if (typeof forwardedRef === "function") forwardedRef(input);
                else (forwardedRef as { current: HTMLInputElement | null }).current = input;
              }
              if (!input) return;
              if (ariaReadOnly) input.setAttribute("aria-readonly", String(ariaReadOnly));
              else input.removeAttribute("aria-readonly");
            }}
            className={cn(
              "group/thumb relative block size-(--slider-thumb) shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 transition-[color,box-shadow] select-none hover:ring-4 has-[:focus-visible]:ring-4 has-[:focus-visible]:focus-outline-flush has-disabled:pointer-events-none has-disabled:opacity-50",
              classNames?.thumb,
            )}
          >
            {showValue && (
              <span
                aria-hidden
                data-slot="slider-value"
                className={cn(
                  "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-meta whitespace-nowrap text-background tabular-nums transition-opacity",
                  showValue === "always"
                    ? "opacity-100"
                    : "opacity-0 group-hover/thumb:opacity-100 group-has-[:focus-visible]/thumb:opacity-100 group-data-dragging/thumb:opacity-100",
                )}
              >
                {formatValue(_values[index] ?? min)}
              </span>
            )}
          </SliderPrimitive.Thumb>
        ))}
      </SliderPrimitive.Control>
      {marks && marks.length > 0 && span > 0 && (
        <SliderMarks marks={marks} min={min} span={span} vertical={vertical} />
      )}
    </SliderPrimitive.Root>
  );
}

export { Slider };
