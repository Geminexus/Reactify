import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Slider } from "../../../primitives/slider";
import type { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useFormat } from "../../../lib/use-format";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { describedBy, FieldFrame, labelId, useFieldClassNames } from "./field-frame";
import { resolveScale, scaleConverter, SCALE_KEY_STEP, SCALE_POSITIONS } from "./slider-scale";

export type SliderFieldConfig = Extract<FieldConfig, { type: "slider" }>;
export type { SliderScale, SliderScaleConfig } from "./slider-scale";

function isPair(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((item) => typeof item === "number" && Number.isFinite(item))
  );
}

function nearestMark(value: number, marks: readonly number[]): number {
  return marks.reduce((best, mark) =>
    Math.abs(mark - value) < Math.abs(best - value) ? mark : best,
  );
}

/**
 * Prende cada polegar às marcas. Pelo teclado, a seta anda até a marca
 * vizinha na direção do movimento (o passo do Base UI, de 1, não chegaria a
 * lugar nenhum entre marcas distantes); `Home` e `End` caem nas pontas. Pelo
 * ponteiro, vale a marca mais próxima de onde ele está.
 */
function snapToMarks(
  next: readonly number[],
  previous: readonly number[],
  marks: readonly number[],
  byKeyboard: boolean,
): number[] {
  const first = marks[0];
  const last = marks[marks.length - 1];
  return next.map((value, index) => {
    const before = previous[index] ?? value;
    if (value === before) return nearestMark(value, marks);
    if (!byKeyboard || value <= first || value >= last) return nearestMark(value, marks);
    const neighbour =
      value > before
        ? marks.find((mark) => mark > before)
        : marks.filter((mark) => mark < before).pop();
    return neighbour ?? nearestMark(value, marks);
  });
}

/**
 * Valor numa faixa contínua (ou preso às marcas, com `snap`), com o número
 * num balão sobre o polegar. Com `range`, o valor é um par `[de, até]`. Sem
 * valor, o controle parte do mínimo (do mínimo ao máximo no intervalo), mas o
 * formulário só recebe número quando a pessoa mexe.
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; próprias
 * (`sliderFieldParts`, chave `SliderField`), `track` (a régua),
 * `indicator` (o trecho preenchido) e `thumb` (cada polegar).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function SliderFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<SliderFieldConfig>) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("SliderField", { classNames: config.classNames }).classNames;
  const markValues = (config.marks ?? []).map((mark) => mark.value).sort((a, b) => a - b);
  const snapping = config.snap === true && markValues.length > 0;
  const min = config.min ?? (snapping ? markValues[0] : 0);
  const max = config.max ?? (snapping ? markValues[markValues.length - 1] : 100);
  const range = config.range === true;

  const unset = value === undefined;

  if (range && !unset && !isPair(value)) {
    throw new Error(`Slider "${config.name}" em intervalo exige um par [número, número].`);
  }
  if (!range && !unset && (typeof value !== "number" || !Number.isFinite(value))) {
    throw new Error(`Slider "${config.name}" exige um número.`);
  }
  const current: number[] = range
    ? isPair(value)
      ? value
      : [min, max]
    : [typeof value === "number" ? value : min];
  // Com snap, o valor guardado tem de estar numa marca: senão a tela mostraria
  // um valor e o formulário enviaria outro.
  if (snapping && !unset) {
    const off = current.find((item) => !markValues.includes(item));
    if (off !== undefined) {
      throw new Error(
        `Slider "${config.name}" com snap recebeu ${off}, fora das marcas [${markValues.join(", ")}].`,
      );
    }
  }

  // Escala não linear: por dentro, a régua anda em posições inteiras (de 0 a
  // `SCALE_POSITIONS`); o valor do campo, as marcas e o texto seguem em valor.
  const scale = resolveScale(config.scale, min, max, config.name);
  const convert = scale ? scaleConverter(scale, min, max, config.step ?? 1) : null;
  const railMarks = convert ? markValues.map(convert.toPosition) : markValues;
  const rail = convert ? current.map(convert.toPosition) : current;
  // A posição de uma marca devolve o valor exato dela, sem o arredondamento do passo.
  const fromRail = (position: number): number => {
    if (!convert) return position;
    const at = railMarks.indexOf(position);
    return at >= 0 ? (markValues[at] as number) : convert.toValue(position);
  };
  const format = config.formatValue ?? formatCount;
  const vertical = config.orientation === "vertical";

  function handleChange(
    next: number | readonly number[],
    reason: SliderPrimitive.Root.ChangeEventReason,
  ) {
    // O Base UI não tem só leitura: a mudança é ignorada aqui e o valor fica.
    if (readonly) return;
    const list = Array.isArray(next) ? next : [next];
    const snapped = (
      snapping ? snapToMarks(list, rail, railMarks, reason === "keyboard") : list
    ).map(fromRail);
    onChange(range ? [snapped[0], snapped[1]] : snapped[0]);
  }

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      {/* A régua e o polegar já esmaecem pelo primitivo. */}
      <div
        className={cn(
          "flex min-h-(--density-option-height) items-center",
          // Em pé, a régua tem o comprimento de `--slider-length` e a largura do que desenha.
          vertical && "h-(--slider-length,12rem) w-fit items-stretch",
          disabled && "cursor-not-allowed",
        )}
      >
        <Slider
          disabled={disabled}
          inputRef={inputRef as Ref<HTMLInputElement>}
          aria-readonly={readonly || undefined}
          data-readonly={readonly || undefined}
          orientation={config.orientation}
          value={rail}
          min={convert ? 0 : min}
          max={convert ? SCALE_POSITIONS : max}
          step={convert ? SCALE_KEY_STEP : (config.step ?? 1)}
          marks={
            convert
              ? config.marks?.map((mark) => ({ ...mark, value: convert.toPosition(mark.value) }))
              : config.marks
          }
          showValue={config.showValue ?? "drag"}
          formatValue={unset ? () => "—" : (position) => format(fromRail(position))}
          // Na escala não linear, o leitor de tela ouve o valor, não a posição.
          valueText={convert ? (position) => format(fromRail(position)) : undefined}
          thumbLabels={range ? [messages.rangeMin, messages.rangeMax] : undefined}
          onValueChange={(next, details) => handleChange(next, details.reason)}
          onValueCommitted={() => {
            if (!readonly) onBlur();
          }}
          aria-labelledby={labelId(id)}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          className={vertical ? undefined : "flex-1"}
          classNames={own}
        />
      </div>
    </FieldFrame>
  );
}

/**
 * Props do `SliderField`: o valor é `number | null`, ou o par `[de, até]` (ou
 * `null`) com `range: true`. União discriminada por `range`, para o `onChange`
 * ter o tipo certo sem cast.
 */
export type SliderFieldProps =
  | (ConventionalProps<SliderFieldConfig, number | null> & { range?: false })
  | (ConventionalProps<SliderFieldConfig, [number, number] | null> & { range: true });

/**
 * Valor numa faixa fora do `FormBuilder`, com o desenho do campo `slider`. Com
 * `range`, o valor é o par `[de, até]`. Sem valor, é `null`; controlado com
 * `value`, não controlado com `defaultValue`.
 *
 * @example <SliderField label="Faixa de valor" range min={0} max={1000} defaultValue={[100, 500]} />
 */
export function SliderField(props: SliderFieldProps): ReactElement {
  // `onChange` e `value` mudam de tipo com `range`; o renderizador fala os dois.
  // A segurança de tipos vem da união pública (`SliderFieldProps`), não deste
  // cast interno.
  return (
    <SliderFieldRenderer
      {...useConventionalField<SliderFieldConfig, number | [number, number] | null>(
        "slider",
        props as unknown as ConventionalProps<SliderFieldConfig, number | [number, number] | null>,
        null,
      )}
    />
  );
}
