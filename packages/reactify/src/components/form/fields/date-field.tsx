import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";
import { eachDayOfInterval, format, isAfter, isBefore, isValid, parse, startOfDay } from "date-fns";
import type { Matcher } from "react-day-picker";
import { z } from "zod";

import type {
  DateRangeValue,
  FieldConfig,
  FieldRendererProps,
  IsoDateRangeValue,
} from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
import { dateInputFormat, formatDateInput, parseDateInput } from "../../../lib/date-input";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";
import { caretAfterTyped, createMask, readTypedCaret, type TypedCaret } from "../../../lib/masks";
import { cn } from "../../../lib/utils";
import { Calendar } from "../../../primitives/calendar";
import { Input } from "../../../primitives/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useKitDefaults } from "../../../lib/kit-defaults";

export type DateFieldConfig = Extract<FieldConfig, { type: "date" }>;

// O valor que chega do formulário passa por aqui antes de virar data: `Date`
// inválido ou texto ("2026-03-15") não são valor do campo.
const singleSchema = z.date().optional();
const rangeSchema = z.object({ from: z.date(), to: z.date() }).optional();

function readValue<T>(schema: z.ZodType<T>, value: unknown, name: string, expected: string): T {
  const parsed = schema.safeParse(value ?? undefined);
  if (!parsed.success) {
    throw new Error(
      `O campo de data "${name}" recebeu um valor que não é ${expected}: ${String(value)}.`,
    );
  }
  return parsed.data;
}

const isoSchema = z.string().optional();
const isoRangeSchema = z.object({ from: z.string(), to: z.string() }).optional();

const isoDayPattern = "yyyy-MM-dd";

/**
 * Lê o texto "yyyy-MM-dd" como o dia local (meia-noite local), nunca pelo
 * `new Date("2026-03-15")`, que lê em UTC e volta um dia em fuso negativo.
 * Texto que não é uma data que existe vira `Date` inválido.
 */
function readIsoDay(text: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return new Date(Number.NaN);
  const date = parse(text, isoDayPattern, new Date(2000, 0, 1));
  // A volta confere que nada foi ajustado na leitura ("2026-02-31").
  return isValid(date) && format(date, isoDayPattern) === text ? date : new Date(Number.NaN);
}

/** Grava o dia local como "yyyy-MM-dd", a partir dos componentes locais (não `toISOString`). */
function writeIsoDay(date: Date): string {
  return format(date, isoDayPattern);
}

/**
 * O valor do formulário em `valueFormat: "iso"` como o campo o usa por dentro:
 * `Date` (inválido, se o texto não é uma data) ou `{ from, to }` de `Date`.
 */
function readIsoValue(value: unknown, name: string, range: boolean | undefined) {
  if (range) {
    const expected = '{ from: "yyyy-MM-dd"; to: "yyyy-MM-dd" }';
    const parsed = readValue(isoRangeSchema, value, name, expected);
    if (!parsed) return undefined;
    const from = readIsoDay(parsed.from);
    const to = readIsoDay(parsed.to);
    // O intervalo não se digita: texto que não é data vem de fora e é erro.
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      throw new Error(
        `O campo de data "${name}" recebeu um valor que não é ${expected}: ${JSON.stringify(value)}. Passe as duas pontas como datas que existem, no formato yyyy-MM-dd.`,
      );
    }
    return { from, to };
  }
  const text = readValue(isoSchema, value, name, "um texto yyyy-MM-dd");
  return text === undefined || text === "" ? undefined : readIsoDay(text);
}

/** O valor que o campo escolheu, escrito como o `valueFormat: "iso"` guarda. */
function writeIsoValue(
  picked: Date | DateRangeValue | undefined,
  text?: string,
): string | IsoDateRangeValue | undefined {
  if (picked === undefined) return undefined;
  if (!(picked instanceof Date)) {
    return { from: writeIsoDay(picked.from), to: writeIsoDay(picked.to) };
  }
  // Texto digitado que não virou data segue como o próprio texto.
  return Number.isNaN(picked.getTime()) ? (text ?? "") : writeIsoDay(picked);
}

/** A tecla que abre o calendário no campo de intervalo: Enter, espaço e Alt+↓. */
function opensCalendar(event: KeyboardEvent): boolean {
  return event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey);
}

/**
 * Chave de comparação do valor de data: o mesmo dia dá a mesma chave mesmo
 * em instâncias diferentes de `Date` (o formulário copia o valor).
 */
function valueKey(value: unknown): string {
  if (value instanceof Date) return `date:${value.getTime()}`;
  if (value === undefined || value === null) return "empty";
  return "other";
}

/** Os dias que não se escolhem: antes de `min`, depois de `max` e os de `isDateDisabled`. */
function disabledDays(config: DateFieldConfig): Matcher[] {
  const disabled: Matcher[] = [];
  if (config.min) disabled.push({ before: config.min });
  if (config.max) disabled.push({ after: config.max });
  if (config.isDateDisabled) disabled.push(config.isDateDisabled);
  return disabled;
}

/**
 * A digitação da data: máscara do formato do locale, cursor preservado, o
 * texto em edição (`draft`) e o motivo de ele não virar valor. Texto completo
 * de uma data aceita vai ao formulário como a data; vazio, como `undefined`;
 * qualquer outro texto, como um `Date` inválido,
 * que o schema recusa (com o texto digitado ao lado, para o `iso` gravá-lo).
 * O motivo aparece ao sair (`leave`).
 */
function useDateTyping(
  config: DateFieldConfig,
  current: unknown,
  onChange: (value: Date | undefined, text?: string) => void,
) {
  const { messages, locale } = useKit();
  const inputFormat = useMemo(() => dateInputFormat(locale), [locale]);
  const mask = useMemo(() => createMask(inputFormat.mask), [inputFormat]);
  // "dd/mm/aaaa": o padrão do locale com as letras das mensagens.
  const pattern = inputFormat.parts
    .map((part) => (part.type === "literal" ? part.value : messages.datePartLetters(part.type)))
    .join("");
  // O texto em edição; `null` fora dela, quando o campo mostra o valor.
  const [draft, setDraft] = useState<string | null>(null);
  const [typedError, setTypedError] = useState<string>();
  // O valor que este campo pôs no formulário por último (`valueKey`). Valor
  // que muda sem ter vindo daqui (`form.reset`, nova sessão do diálogo) tira
  // o texto em edição e o erro dele: valem o valor novo.
  const currentKey = valueKey(current);
  const [emittedKey, setEmittedKey] = useState(currentKey);
  const [seenKey, setSeenKey] = useState(currentKey);
  if (seenKey !== currentKey) {
    setSeenKey(currentKey);
    if (currentKey !== emittedKey) {
      setDraft(null);
      setTypedError(undefined);
    }
  }
  // Cursor em caracteres digitados, como no campo de texto com máscara: a
  // máscara remontada leva o cursor ao fim, e ele volta ao mesmo algarismo.
  const caret = useRef<{ input: HTMLInputElement; typed: TypedCaret } | null>(null);

  useLayoutEffect(() => {
    const pending = caret.current;
    caret.current = null;
    if (!pending || pending.input !== document.activeElement) return;
    const position = caretAfterTyped(mask, pending.input.value, pending.typed);
    pending.input.setSelectionRange(position, position);
  });

  const write = (date: Date) => formatDateInput(date, inputFormat);

  // O motivo de uma data que existe não ser aceita, na ordem min, max, bloqueio.
  const rejection = (date: Date): string | undefined => {
    if (config.min && isBefore(date, startOfDay(config.min))) {
      return messages.dateMin(write(config.min));
    }
    if (config.max && isAfter(date, startOfDay(config.max))) {
      return messages.dateMax(write(config.max));
    }
    if (config.isDateDisabled?.(date)) return messages.dateUnavailable;
    return undefined;
  };

  // `shown`: o texto que o campo mostrava antes desta digitação.
  const type = (input: HTMLInputElement, shown: string) => {
    caret.current = { input, typed: readTypedCaret(input, shown) };
    const masked = mask.masked(input.value);
    setDraft(masked);
    setTypedError(undefined);
    const date = parseDateInput(masked, inputFormat);
    const accepted = date && !rejection(date) ? date : undefined;
    // Texto que não serve vai ao formulário como o `Date` inválido do campo:
    // o `z.date()` do schema (opcional ou não) o recusa e o envio para, em vez
    // de sair sem a data (ou apagar a que estava salva).
    const next = masked === "" ? undefined : (accepted ?? new Date(Number.NaN));
    // No `iso`, o valor inválido é o próprio texto: cada texto novo é um valor novo.
    const textValue = config.valueFormat === "iso" && next instanceof Date && Number.isNaN(+next);
    const same =
      !textValue &&
      (next === current ||
        (next instanceof Date &&
          current instanceof Date &&
          Object.is(next.getTime(), current.getTime())));
    if (same) return;
    setEmittedKey(valueKey(next));
    onChange(next, masked);
  };

  const leave = () => {
    if (draft === "") setDraft(null);
    if (!draft) return;
    const date = parseDateInput(draft, inputFormat);
    const problem = date ? rejection(date) : messages.dateInvalid(pattern);
    if (problem) setTypedError(problem);
    else setDraft(null);
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  return { pattern, draft, typedError, write, type, leave, reset };
}

/**
 * O calendário do popover. No `range`, guarda a ponta do primeiro clique e
 * entrega o intervalo no segundo (em ordem, qualquer que seja a do clique).
 * Remonta a cada abertura, então a ponta pendente some ao fechar.
 */
function FieldCalendar({
  config,
  single,
  range,
  onPick,
  className,
}: {
  config: DateFieldConfig;
  single: Date | undefined;
  range: DateRangeValue | undefined;
  onPick: (value: Date | DateRangeValue) => void;
  className?: string;
}) {
  const [rangeStart, setRangeStart] = useState<Date>();
  const common = {
    className,
    startMonth: config.min,
    endMonth: config.max,
    disabled: disabledDays(config),
    holidays: config.holidays,
  };
  if (!config.range) {
    return (
      <Calendar
        mode="single"
        required
        selected={single}
        defaultMonth={single}
        onSelect={onPick}
        {...common}
      />
    );
  }
  return (
    <Calendar
      mode="range"
      selected={rangeStart ? { from: rangeStart, to: undefined } : range}
      defaultMonth={range?.from}
      onSelect={(_, day) => {
        if (!rangeStart) {
          setRangeStart(day);
          return;
        }
        const [from, to] = isBefore(day, rangeStart) ? [day, rangeStart] : [rangeStart, day];
        // Intervalo não atravessa dia bloqueado: o segundo clique recomeça
        // dali, como uma ponta nova. (`min` e `max` já ficam fora das pontas.)
        const blocked = config.isDateDisabled;
        if (blocked && eachDayOfInterval({ start: from, end: to }).some((date) => blocked(date))) {
          setRangeStart(day);
          return;
        }
        onPick({ from, to });
      }}
      {...common}
    />
  );
}

/**
 * Data sem hora, digitada com máscara no formato do `locale` do `KitProvider`
 * ("dd/mm/aaaa" em pt-BR, "mm/dd/yyyy" em en-US) ou escolhida no calendário,
 * que o botão de ícone abre. O valor é um `Date` (meia-noite local); com
 * `range`, `{ from, to }`, escolhido só no calendário (o texto é só leitura).
 *
 * Só texto completo, de uma data que existe e aceita (`min`, `max`,
 * `isDateDisabled`), vira valor; qualquer outro texto vai ao formulário como
 * `Date` inválido, que o `z.date()` do schema recusa (o envio para). Ao sair
 * do campo, o texto que não serve fica à vista com o erro do motivo.
 *
 * Com `valueFormat: "iso"` o valor é o texto `"yyyy-MM-dd"` (do dia local, sem
 * passar por UTC) e o texto digitado que não vira data vai ao valor como o
 * próprio texto, que o `z.iso.date()` do schema recusa. No intervalo, Enter,
 * espaço e Alt+↓ no campo abrem o calendário.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`dateFieldParts`, chave `DateField`): `popup` (o popover) e `calendar` (o
 * calendário dentro dele).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function DateFieldRenderer({
  config,
  id,
  value: storedValue,
  onChange: storeValue,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<DateFieldConfig>) {
  const { messages, locale, icons } = useKit();
  // Por dentro o campo só fala `Date`; o `iso` traduz na entrada e na saída.
  const iso = config.valueFormat === "iso";
  const value = iso ? readIsoValue(storedValue, config.name, config.range) : storedValue;
  const onChange = (next: Date | DateRangeValue | undefined, text?: string) =>
    storeValue(iso ? writeIsoValue(next, text) : next);
  const typing = useDateTyping(config, value, onChange);
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const own = useKitDefaults("DateField", { classNames: config.classNames }).classNames;
  // Texto digitado que não serve vai ao formulário como `Date` inválido (o
  // schema o recusa). O campo pode remontar com ele (etapa do diálogo, `show`)
  // já sem o texto: fica vazio, com erro, e o envio segue bloqueado. Valor de
  // fora com outro formato (texto, objeto) continua sendo erro.
  const invalidValue = value instanceof Date && Number.isNaN(value.getTime());
  const single =
    config.range || invalidValue
      ? undefined
      : readValue(singleSchema, value, config.name, "um Date");
  const range = config.range
    ? readValue(rangeSchema, value, config.name, "{ from: Date; to: Date }")
    : undefined;
  // `defaultOpen`: o calendário nasce aberto (nunca com `readonly` nem `disabled`).
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const popupProps = { "data-slot": "date-field-popup", className: cn("w-auto p-0", own?.popup) };
  const anchor = useRef<HTMLDivElement>(null);

  const display = range
    ? messages.dateRange(typing.write(range.from), typing.write(range.to))
    : (typing.draft ?? (single ? typing.write(single) : ""));
  const shownError = typing.typedError
    ? [typing.typedError]
    : (error ?? (invalidValue && typing.draft === null ? [messages.invalidDate] : undefined));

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
          // Só leitura ou desabilitado: o calendário não abre.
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
          // O texto se julga quando o foco sai da moldura inteira (do input ou
          // dos botões de calendário e de limpar), não quando passa do input
          // para um desses botões: o erro abriria espaço sob o campo e
          // deslocaria o botão entre o pressionar e o soltar do clique. Foco
          // que vai para o calendário aberto também não julga; o calendário
          // julga ao fechar.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (event.currentTarget.contains(next)) return;
            if (open || next?.closest("[data-slot=date-field-popup]")) return;
            typing.leave();
          }}
        >
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            onClear={
              clearable && !readonly && (display !== "" || invalidValue)
                ? () => {
                    typing.reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            {readonly || disabled ? (
              <IconSlot className="pl-2.5 text-muted-foreground">{icons.calendar}</IconSlot>
            ) : (
              <PopoverTrigger
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.openCalendar}
                    // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
                    className="mx-0.5 self-center group-data-[variant=underlined]/field-box:justify-start md:size-8"
                  />
                }
              >
                {icons.calendar}
              </PopoverTrigger>
            )}
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              value={display}
              inputMode={config.range ? undefined : "numeric"}
              onChange={(event) => typing.type(event.target, display)}
              // Enter envia o formulário sem sair do campo: o texto se julga antes,
              // para o erro ser o do motivo (fora do limite, data que não existe).
              onKeyDown={(event) => {
                // O intervalo não se digita: Enter, espaço e Alt+↓ abrem o
                // calendário (Enter não envia o formulário).
                if (config.range && !readonly && !disabled && opensCalendar(event)) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                if (event.key === "Enter") typing.leave();
              }}
              onBlur={onBlur}
              // O intervalo se escolhe no calendário: clicar no texto o abre.
              onClick={() => {
                if (config.range && !readonly && !disabled) setOpen(true);
              }}
              readOnly={readonly || config.range}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={
                config.placeholder ??
                (config.range ? messages.dateRange(typing.pattern, typing.pattern) : typing.pattern)
              }
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </div>
        <PopoverContent anchor={anchor} align="start" {...popupProps}>
          <FieldCalendar
            // O fundo é o do popup (o primitivo o tirava por `popover-content`).
            className={cn("bg-transparent", own?.calendar)}
            config={config}
            single={single}
            range={range}
            onPick={(picked) => {
              typing.reset();
              onChange(picked);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/**
 * Props do `DateField`: a config do tipo `date` mais o contrato de valor. O
 * valor é um `Date` (ou `null` sem data) e, com `range`, um
 * `{ from, to }` (ou `null`). Com `valueFormat="iso"`, o texto `"yyyy-MM-dd"`
 * (e `{ from, to }` em texto com `range`).
 */
export type DateFieldProps =
  | (ConventionalProps<DateFieldConfig, Date | null> & { range?: false; valueFormat?: "date" })
  | (ConventionalProps<DateFieldConfig, DateRangeValue | null> & {
      range: true;
      valueFormat?: "date";
    })
  | (ConventionalProps<DateFieldConfig, string | null> & { range?: false; valueFormat: "iso" })
  | (ConventionalProps<DateFieldConfig, IsoDateRangeValue | null> & {
      range: true;
      valueFormat: "iso";
    });

/**
 * Data fora do `FormBuilder`, com a mesma máscara do `locale` do
 * `KitProvider` e o mesmo calendário do campo `date` do formulário. Controlado
 * com `value`, não controlado com `defaultValue`; o `onChange` recebe o
 * `Date` (ou `{ from, to }` com `range`) e `undefined` ao limpar. Texto
 * digitado que não é uma data aceita chega como `Date` inválido, que o
 * `z.date()` do schema recusa. Com `valueFormat="iso"`, o valor é o texto
 * `"yyyy-MM-dd"` (`{ from, to }` em texto com `range`) e o texto digitado que
 * não é data chega como o próprio texto, que o `z.iso.date()` recusa. Serve
 * direto no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <DateField label="Entrega" min={new Date()} />
 */
export function DateField(props: DateFieldProps): ReactElement {
  return (
    <DateFieldRenderer
      {...useConventionalField<
        DateFieldConfig,
        Date | DateRangeValue | string | IsoDateRangeValue | null
      >(
        "date",
        props as ConventionalProps<
          DateFieldConfig,
          Date | DateRangeValue | string | IsoDateRangeValue | null
        >,
        null,
      )}
    />
  );
}
