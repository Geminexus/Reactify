import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
  type RefObject,
} from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { caretAfterTyped, createMask, readTypedCaret, type TypedCaret } from "../../../lib/masks";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { Input } from "../../../primitives/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";

export type TimeFieldConfig = Extract<FieldConfig, { type: "time" }>;

/** A hora do dia em partes; o campo só fala isto por dentro. */
interface Clock {
  hour: number;
  minute: number;
  second: number;
}

/** Como a hora aparece e se digita: o relógio (12 ou 24 horas) e os segundos. */
interface ClockFormat {
  hour12: boolean;
  seconds: boolean;
}

const DAY_SECONDS = 24 * 60 * 60;
const DEFAULT_STEP_MINUTES = 30;

const storedPattern = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/** Lê o valor guardado (`"HH:mm"` ou `"HH:mm:ss"`, 24 horas); outro texto não é hora. */
function readStored(value: unknown): Clock | undefined {
  if (typeof value !== "string") return undefined;
  const match = storedPattern.exec(value);
  if (!match) return undefined;
  return { hour: Number(match[1]), minute: Number(match[2]), second: Number(match[3] ?? 0) };
}

const pad = (part: number) => String(part).padStart(2, "0");

/** Grava a hora como o valor do campo: sempre 24 horas, com segundos só se pedidos. */
function writeStored(clock: Clock, seconds: boolean): string {
  const base = `${pad(clock.hour)}:${pad(clock.minute)}`;
  return seconds ? `${base}:${pad(clock.second)}` : base;
}

const secondsOf = (clock: Clock) => clock.hour * 3600 + clock.minute * 60 + clock.second;

function clockOf(total: number): Clock {
  const wrapped = ((total % DAY_SECONDS) + DAY_SECONDS) % DAY_SECONDS;
  return {
    hour: Math.floor(wrapped / 3600),
    minute: Math.floor((wrapped % 3600) / 60),
    second: wrapped % 60,
  };
}

/** A hora como a pessoa a vê e digita: "14:30" ou "02:30 PM". */
function writeShown(clock: Clock, format: ClockFormat): string {
  const hour = format.hour12 ? clock.hour % 12 || 12 : clock.hour;
  const base = `${pad(hour)}:${pad(clock.minute)}${format.seconds ? `:${pad(clock.second)}` : ""}`;
  return format.hour12 ? `${base} ${clock.hour < 12 ? "AM" : "PM"}` : base;
}

/**
 * Lê o texto digitado. Aceita o que falta por óbvio: só a hora ("14" é
 * 14:00), os segundos ("14:30" com `seconds` é 14:30:00) e a segunda letra
 * do período ("02:30 P" é PM). No relógio de 12 horas, sem período não é
 * hora: 02:30 pode ser da manhã ou da tarde.
 */
function parseShown(text: string, format: ClockFormat): Clock | undefined {
  const match = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([AP])?M?$/i.exec(text.trim());
  if (!match) return undefined;
  const [, hourText, minuteText, secondText, period] = match;
  // Minuto sem os dois algarismos ("14:3") não fecha a hora.
  if (secondText !== undefined && !format.seconds) return undefined;
  let hour = Number(hourText);
  const minute = Number(minuteText ?? 0);
  const second = Number(secondText ?? 0);
  if (minute > 59 || second > 59) return undefined;
  if (format.hour12) {
    if (!period || hour < 1 || hour > 12) return undefined;
    hour = (hour % 12) + (period.toUpperCase() === "P" ? 12 : 0);
  } else if (period || hour > 23) {
    return undefined;
  }
  return { hour, minute, second };
}

/** O texto tem todas as partes do relógio em vigor (o "M" do período pode faltar). */
function isComplete(text: string, format: ClockFormat): boolean {
  const seconds = format.seconds ? ":\\d{2}" : "";
  const period = format.hour12 ? " [AP]M?" : "";
  return new RegExp(`^\\d{2}:\\d{2}${seconds}${period}$`).test(text);
}

/** O relógio do `locale`: 12 horas quando a hora 13 não aparece como "13". */
function useClockFormat(config: TimeFieldConfig): ClockFormat {
  const { formatDate } = useFormat();
  return useMemo(() => {
    const sample = formatDate(new Date(2000, 0, 1, 13, 0), "time") ?? "13:00";
    const hour12 = config.hourCycle ? config.hourCycle === 12 : !sample.includes("13");
    return { hour12, seconds: config.seconds === true };
  }, [formatDate, config.hourCycle, config.seconds]);
}

/** As partes da hora no texto mostrado: onde cada uma começa e termina. */
type Segment = "hour" | "minute" | "second" | "period";

function segmentRanges(
  format: ClockFormat,
): Array<{ segment: Segment; start: number; end: number }> {
  const ranges: Array<{ segment: Segment; start: number; end: number }> = [
    { segment: "hour", start: 0, end: 2 },
    { segment: "minute", start: 3, end: 5 },
  ];
  if (format.seconds) ranges.push({ segment: "second", start: 6, end: 8 });
  if (format.hour12) {
    const start = format.seconds ? 9 : 6;
    ranges.push({ segment: "period", start, end: start + 2 });
  }
  return ranges;
}

/** A parte sob o cursor (a última, com o cursor depois dela). */
function segmentAt(position: number, format: ClockFormat) {
  const ranges = segmentRanges(format);
  return ranges.find((range) => position <= range.end) ?? ranges[ranges.length - 1]!;
}

/** Soma um passo à parte: a hora, o minuto e o segundo dão a volta sem mexer nas outras. */
function stepSegment(clock: Clock, segment: Segment, delta: number): Clock {
  const turn = (value: number, size: number) => (((value + delta) % size) + size) % size;
  if (segment === "hour") return { ...clock, hour: turn(clock.hour, 24) };
  if (segment === "minute") return { ...clock, minute: turn(clock.minute, 60) };
  if (segment === "second") return { ...clock, second: turn(clock.second, 60) };
  return { ...clock, hour: (clock.hour + 12) % 24 };
}

/**
 * A digitação da hora, no molde da data: máscara do relógio em vigor, cursor
 * preservado, o texto em edição (`draft`) e o motivo de ele não virar valor.
 * Texto de um horário aceito vai ao formulário como `"HH:mm"`; vazio, como
 * `undefined`; qualquer outro, como o próprio texto, que o schema recusa. O
 * motivo aparece ao sair (`leave`), que também completa o que falta por
 * óbvio ("14" vira 14:00).
 */
function useTimeTyping(
  config: TimeFieldConfig,
  format: ClockFormat,
  current: unknown,
  onChange: (value: string | undefined) => void,
) {
  const { messages } = useKit();
  const mask = useMemo(
    () => createMask(`##:##${format.seconds ? ":##" : ""}${format.hour12 ? " AA" : ""}`),
    [format],
  );
  // "hh:mm" (com ":ss" e " AM/PM" quando valem), com as letras das mensagens.
  const pattern = [
    messages.timePartLetters("hour"),
    messages.timePartLetters("minute"),
    ...(format.seconds ? [messages.timePartLetters("second")] : []),
  ]
    .join(":")
    .concat(format.hour12 ? " AM/PM" : "");
  const min = readStored(config.min);
  const max = readStored(config.max);
  const [draft, setDraft] = useState<string | null>(null);
  const [typedError, setTypedError] = useState<string>();
  // O valor que este campo pôs no formulário por último. Valor que muda sem
  // ter vindo daqui (`form.reset`, nova sessão do diálogo) tira o texto em
  // edição e o erro dele.
  const [emitted, setEmitted] = useState(current);
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    if (current !== emitted) {
      setDraft(null);
      setTypedError(undefined);
    }
  }
  const caret = useRef<{ input: HTMLInputElement; typed: TypedCaret } | null>(null);
  // A parte a selecionar depois de um passo das setas.
  const select = useRef<{ input: HTMLInputElement; start: number; end: number } | null>(null);

  useLayoutEffect(() => {
    const picked = select.current;
    select.current = null;
    if (picked && picked.input === document.activeElement) {
      picked.input.setSelectionRange(picked.start, picked.end);
      caret.current = null;
      return;
    }
    const pending = caret.current;
    caret.current = null;
    if (!pending || pending.input !== document.activeElement) return;
    const position = caretAfterTyped(mask, pending.input.value, pending.typed);
    pending.input.setSelectionRange(position, position);
  });

  const write = (clock: Clock) => writeShown(clock, format);

  // O motivo de um horário que existe não ser aceito.
  const rejection = (clock: Clock): string | undefined => {
    if (min && secondsOf(clock) < secondsOf(min)) return messages.timeMin(write(min));
    if (max && secondsOf(clock) > secondsOf(max)) return messages.timeMax(write(max));
    return undefined;
  };

  const emit = (next: string | undefined) => {
    if (next === current) return;
    setEmitted(next);
    onChange(next);
  };

  // `shown`: o texto que o campo mostrava antes desta digitação.
  const type = (input: HTMLInputElement, shown: string) => {
    caret.current = { input, typed: readTypedCaret(input, shown) };
    const masked = mask.masked(input.value).toUpperCase();
    setDraft(masked);
    setTypedError(undefined);
    // Só o texto completo vira hora enquanto se digita ("14" ainda pode ser 14:30).
    const clock = isComplete(masked, format) ? parseShown(masked, format) : undefined;
    if (masked === "") emit(undefined);
    else emit(clock && !rejection(clock) ? writeStored(clock, format.seconds) : masked);
  };

  const leave = () => {
    if (draft === "") setDraft(null);
    if (!draft) return;
    const clock = parseShown(draft, format);
    const problem = clock ? rejection(clock) : messages.timeInvalid(pattern);
    if (problem || !clock) {
      setTypedError(problem);
      return;
    }
    setDraft(null);
    emit(writeStored(clock, format.seconds));
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  /** ↑ e ↓: um passo na parte sob o cursor, sem sair de `min` e `max`. */
  const step = (input: HTMLInputElement, delta: number) => {
    const shown = draft ?? "";
    const base = parseShown(shown, format) ?? readStored(current) ?? min ?? clockOf(0);
    const range = segmentAt(input.selectionStart ?? 0, format);
    // Sem valor, a primeira seta mostra o ponto de partida, sem andar.
    const started = parseShown(shown, format) !== undefined || readStored(current) !== undefined;
    let next = started ? stepSegment(base, range.segment, delta) : base;
    if (min && secondsOf(next) < secondsOf(min)) next = delta > 0 ? min : (max ?? min);
    if (max && secondsOf(next) > secondsOf(max)) next = delta > 0 ? (min ?? max) : max;
    reset();
    select.current = { input, start: range.start, end: range.end };
    emit(writeStored(next, format.seconds));
  };

  return { pattern, draft, typedError, write, type, leave, reset, step, rejection };
}

/** Os horários da lista: de `min` (ou 00:00) a `max` (ou o fim do dia), de `step` em `step` minutos. */
function listTimes(config: TimeFieldConfig): Clock[] {
  const minutes = typeof config.step === "number" && config.step > 0 ? config.step : undefined;
  const size = (minutes ?? DEFAULT_STEP_MINUTES) * 60;
  const from = secondsOf(readStored(config.min) ?? clockOf(0));
  const max = readStored(config.max);
  const to = max ? secondsOf(max) : DAY_SECONDS - 1;
  const times: Clock[] = [];
  for (let at = from; at <= to; at += size) times.push(clockOf(at));
  return times;
}

/**
 * A lista de horários do painel: um `listbox` com um horário por linha. O
 * foco entra no horário do valor (ou no primeiro a partir dele); as setas, o
 * Home e o End andam, e Enter ou clique escolhem.
 */
function TimeOptions({
  times,
  current,
  format,
  labelledBy,
  focusRef,
  onPick,
  className,
}: {
  times: readonly Clock[];
  current: Clock | undefined;
  format: ClockFormat;
  labelledBy: string;
  /** O horário que recebe o foco ao abrir. */
  focusRef: RefObject<HTMLButtonElement | null>;
  onPick: (clock: Clock) => void;
  className?: string;
}) {
  const at = current ? secondsOf(current) : undefined;
  // Onde o foco entra: o horário do valor, senão o primeiro depois dele.
  const found = at === undefined ? 0 : times.findIndex((time) => secondsOf(time) >= at);
  const start = found === -1 ? times.length - 1 : found;
  const list = useRef<HTMLDivElement>(null);

  // O horário de partida fica à vista ao abrir (a lista do dia inteiro rola).
  useLayoutEffect(() => {
    focusRef.current?.scrollIntoView?.({ block: "center" });
  }, [focusRef]);

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? [],
    );
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowDown: Math.min(index + 1, options.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: options.length - 1,
      PageDown: Math.min(index + 6, options.length - 1),
      PageUp: Math.max(index - 6, 0),
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    options[target]?.focus();
  };

  return (
    <div
      ref={list}
      role="listbox"
      aria-labelledby={labelledBy}
      data-slot="time-field-list"
      onKeyDown={move}
      className="flex max-h-64 flex-col overflow-y-auto p-1"
    >
      {times.map((time, index) => {
        const selected = at !== undefined && secondsOf(time) === at;
        return (
          <button
            key={secondsOf(time)}
            ref={index === start ? focusRef : undefined}
            type="button"
            role="option"
            aria-selected={selected}
            data-slot="time-field-option"
            data-selected={selected || undefined}
            // Uma parada de Tab para a lista; as setas andam dentro.
            tabIndex={index === start ? 0 : -1}
            onClick={() => onPick(time)}
            className={cn(
              "flex min-h-(--density-option-height) shrink-0 cursor-default items-center rounded-sm px-2 text-ui font-normal tabular-nums outline-hidden select-none",
              // O foco entra pela lista ao abrir (também depois de um clique): o horário em foco fica marcado.
              "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
              // O horário do valor: peso e ✓ (a cor nunca é a única pista).
              "justify-between gap-3 data-selected:font-semibold",
              className,
            )}
          >
            {writeShown(time, format)}
            {selected && <KitIcon name="check" className="size-4 text-primary" />}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Hora do dia, digitada com máscara ou escolhida na lista de horários que o
 * botão do relógio abre (de `step` em `step` minutos, dentro de `min` e
 * `max`). O valor é o texto `"HH:mm"` em 24 horas (`"HH:mm:ss"` com
 * `seconds`); o que a pessoa vê e digita segue o relógio do `locale` do
 * `KitProvider` ("14:30" em pt-BR, "02:30 PM" em en-US), ou o `hourCycle`.
 *
 * ↑ e ↓ somam e tiram um da parte sob o cursor (hora, minuto, segundo ou
 * período), sem sair de `min` e `max`; Alt+↓ abre a lista. Ao sair, o campo
 * completa o que falta por óbvio ("14" vira 14:00) e mostra o motivo do
 * texto que não serve. Texto que não é um horário aceito vai ao formulário
 * como o próprio texto, que o `z.iso.time()` do schema recusa.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`timeFieldParts`, chave `TimeField`): `popup` e `option`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function TimeFieldRenderer({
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
}: FieldRendererProps<TimeFieldConfig>) {
  const { messages, icons } = useKit();
  const format = useClockFormat(config);
  const stored = value === undefined || value === null || value === "" ? undefined : value;
  const typing = useTimeTyping(config, format, stored, onChange);
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("TimeField", { classNames: config.classNames }).classNames;
  const clock = readStored(stored);
  // Texto que não é hora (digitado e deixado, ou vindo de fora): fica à vista, com erro.
  const invalidValue = stored !== undefined && clock === undefined;
  const hasList = config.step !== false;
  const [open, setOpen] = useState(() => !!config.defaultOpen && hasList && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const focusOption = useRef<HTMLButtonElement>(null);
  // A lista só existe aberta.
  const times = open ? listTimes(config) : [];

  const display =
    typing.draft ?? (clock ? typing.write(clock) : invalidValue ? String(stored) : "");
  // Valor guardado fora de `min` e `max` (vindo de fora): o motivo fica à vista.
  const outOfRange = clock && typing.draft === null ? typing.rejection(clock) : undefined;
  const ownError =
    typing.typedError ??
    (invalidValue && typing.draft === null ? messages.timeInvalid(typing.pattern) : undefined);
  const shownError = ownError ? [ownError] : (error ?? (outOfRange ? [outOfRange] : undefined));
  const popupSlot = "time-field-popup";

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={shownError}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          // Só leitura ou desabilitado: a lista não abre.
          if (next && (readonly || disabled)) return;
          setOpen(next);
          if (!next) {
            typing.leave();
            onBlur();
          }
        }}
      >
        <div
          ref={anchor}
          // O texto se julga quando o foco sai da moldura inteira, não quando
          // passa do input para o botão do relógio ou o de limpar (o erro
          // deslocaria o botão entre o pressionar e o soltar do clique).
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (event.currentTarget.contains(next)) return;
            if (open || next?.closest(`[data-slot=${popupSlot}]`)) return;
            typing.leave();
          }}
        >
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            open={open}
            onClear={
              clearable && !readonly && display !== ""
                ? () => {
                    typing.reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            {!hasList || readonly || disabled ? (
              <IconSlot className="pr-1.5 pl-2.5 text-muted-foreground">{icons.clock}</IconSlot>
            ) : (
              <PopoverTrigger
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.openTimeOptions}
                    // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
                    className="mx-0.5 self-center group-data-[variant=underlined]/field-box:justify-start md:size-8"
                  />
                }
              >
                {icons.clock}
              </PopoverTrigger>
            )}
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              // O relógio de 12 horas pede as letras do período: teclado de texto.
              inputMode={format.hour12 ? undefined : "numeric"}
              autoComplete="off"
              {...inputProps}
              value={display}
              onChange={(event) => typing.type(event.target, display)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey && hasList) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  typing.step(event.currentTarget, event.key === "ArrowUp" ? 1 : -1);
                  return;
                }
                // Enter envia o formulário sem sair do campo: o texto se julga antes.
                if (event.key === "Enter") typing.leave();
              }}
              onBlur={onBlur}
              readOnly={readonly}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder ?? typing.pattern}
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </div>
        {hasList && (
          <PopoverContent
            anchor={anchor}
            align="start"
            initialFocus={focusOption}
            data-slot={popupSlot}
            className={cn("w-auto min-w-32 gap-0 p-0", own?.popup)}
          >
            <TimeOptions
              times={times}
              current={clock}
              format={format}
              labelledBy={labelId(id)}
              focusRef={focusOption}
              className={own?.option}
              onPick={(picked) => {
                typing.reset();
                onChange(writeStored(picked, format.seconds));
                setOpen(false);
              }}
            />
          </PopoverContent>
        )}
      </Popover>
    </FieldFrame>
  );
}

/** Props do `TimeField`: a config do tipo `time` mais o contrato de valor (o texto `"HH:mm"`). */
export type TimeFieldProps = ConventionalProps<TimeFieldConfig, string | null>;

/**
 * Hora do dia fora do `FormBuilder`, com a mesma máscara e a mesma lista de
 * horários do campo `time` do formulário. Controlado com `value`, não
 * controlado com `defaultValue`; o `onChange` recebe o texto `"HH:mm"` em 24
 * horas (`"HH:mm:ss"` com `seconds`) e `undefined` ao limpar. Serve direto
 * no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <TimeField label="Horário da entrega" min="08:00" max="18:00" step={15} />
 */
export function TimeField(props: TimeFieldProps): ReactElement {
  return (
    <TimeFieldRenderer
      {...useConventionalField<TimeFieldConfig, string | null>("time", props, null)}
    />
  );
}
