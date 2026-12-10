import {
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { useFieldCellWidthClass } from "./field-box-density";

export type OtpFieldConfig = Extract<FieldConfig, { type: "otp" }>;

// Só o que o `pattern` aceita; no alfanumérico, as letras viram maiúsculas.
const sanitize = (text: string, pattern: "numeric" | "alphanumeric") =>
  pattern === "alphanumeric"
    ? text.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
    : text.replace(/\D/g, "");

/**
 * Código de N dígitos, uma casa por dígito. O valor é a string inteira e
 * sempre contínua: a casa vazia só aceita foco se as anteriores estão
 * preenchidas (o clique adiante vai para a primeira vazia). Digitar avança de
 * casa, Backspace numa casa vazia apaga a anterior, Delete apaga a casa e as
 * setas andam entre as casas. Colar (ou o preenchimento automático do
 * celular) espalha o código pelas casas.
 *
 * O grupo é uma parada de Tab só (a casa da vez) e leva o rótulo do campo;
 * cada casa tem o próprio nome ("Dígito 1 de 6").
 *
 * Partes: as da chave `Field` (`box` e `control` valem em cada casa) e a
 * própria (`otpFieldParts`, chave `OtpField`): `cell`, a moldura de cada
 * casa, só no código. A casa é quadrada: a largura é a altura da moldura na
 * densidade dela (44px abaixo de 768px e 36px a partir de `md` em `default`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function OtpFieldRenderer({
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
}: FieldRendererProps<OtpFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("OtpField", { classNames: config.classNames }).classNames;
  const cellWidth = useFieldCellWidthClass(config.density);
  const { length } = config;
  const pattern = config.pattern ?? "numeric";
  const code = typeof value === "string" ? value.slice(0, length) : "";
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  // O código mais novo, já antes de o formulário redesenhar: o foco que segue
  // a digitação consulta este, não o da renderização anterior.
  const latest = useRef(code);
  latest.current = code;
  const current = Math.min(code.length, length - 1);

  const focusBox = (index: number) => boxes.current[Math.min(index, length - 1)]?.focus();

  // Código completo e novo: avisa quem usa e, se pedido, envia o formulário.
  const complete = (next: string) => {
    config.onComplete?.(next);
    if (config.submitOnComplete) boxes.current[0]?.form?.requestSubmit();
  };

  // Escreve os dígitos a partir da casa `index`, sobrepondo os que já estavam.
  const write = (index: number, text: string) => {
    const digits = sanitize(text, pattern);
    // Só leitura: nem a digitação nem a colagem mexem no código.
    if (readonly || digits === "") return;
    const previous = latest.current;
    const next = (previous.slice(0, index) + digits + previous.slice(index + digits.length)).slice(
      0,
      length,
    );
    latest.current = next;
    onChange(next);
    if (next.length === length && next !== previous) complete(next);
    focusBox(index + digits.length);
  };

  const erase = (index: number) => {
    if (readonly) return;
    const previous = latest.current;
    // Casa preenchida: apaga ela mesma. Vazia: volta e apaga a anterior.
    const target = index < previous.length ? index : index - 1;
    if (target < 0) return;
    const next = previous.slice(0, target) + previous.slice(target + 1);
    latest.current = next;
    onChange(next);
    focusBox(target);
  };

  const keyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Backspace":
        event.preventDefault();
        erase(index);
        return;
      case "Delete":
        // Só apaga a própria casa; vazia, não há o que apagar.
        event.preventDefault();
        if (index < latest.current.length) erase(index);
        return;
      case "ArrowLeft":
        event.preventDefault();
        if (index > 0) focusBox(index - 1);
        return;
      case "ArrowRight":
        event.preventDefault();
        focusBox(index + 1);
        return;
    }
  };

  const paste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    write(index, event.clipboardData.getData("text"));
  };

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
      <div
        role="group"
        aria-labelledby={labelId(id)}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        aria-busy={config.loading || undefined}
        className="flex flex-wrap gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <FieldBox
            key={index}
            variant={config.variant}
            density={config.density}
            rounded={config.rounded}
            readonly={readonly}
            disabled={disabled}
            loading={config.loading}
            slot="otp-field-cell"
            className={cn(cellWidth, classNames?.box, own?.cell)}
          >
            <Input
              {...fieldControlAttrs(undefined, "otp-field-input")}
              id={index === 0 ? id : undefined}
              ref={(element) => {
                boxes.current[index] = element;
                if (index === 0 && inputRef) assignRef(inputRef as Ref<HTMLInputElement>, element);
              }}
              name={index === 0 ? config.name : undefined}
              value={code[index] ?? ""}
              type={config.masked ? "password" : "text"}
              inputMode={pattern === "numeric" ? "numeric" : "text"}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={messages.otpDigit(index + 1, length)}
              aria-describedby={describedBy(id, { hint: config.hint, error })}
              aria-required={required || undefined}
              readOnly={readonly}
              disabled={disabled}
              aria-invalid={!!error || undefined}
              tabIndex={index === current ? 0 : -1}
              onFocus={(event) => {
                if (index > latest.current.length) focusBox(latest.current.length);
                else event.currentTarget.select();
              }}
              onChange={(event) => write(index, typedIn(code[index], event.target.value))}
              onKeyDown={(event) => keyDown(index, event)}
              onPaste={(event) => paste(index, event)}
              onBlur={onBlur}
              className={cn(
                fieldControlClass,
                "px-0 text-center tabular-nums",
                classNames?.control,
              )}
            />
          </FieldBox>
        ))}
      </div>
    </FieldFrame>
  );
}

// Casa preenchida e sem seleção: o input traz o dígito antigo junto do novo.
// Fica só o novo, para a tecla trocar a casa em vez de invadir a seguinte.
function typedIn(previous: string | undefined, text: string) {
  if (previous === undefined || text.length !== 2) return text;
  return text.startsWith(previous) ? text.slice(1) : text.slice(0, 1);
}

// O `ref` do formulário (foco no erro) fica na primeira casa.
function assignRef<T>(ref: Ref<T>, element: T | null) {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}

/** Props do `OtpField`: a config do tipo `otp` mais o contrato de valor (string). */
export type OtpFieldProps = ConventionalProps<OtpFieldConfig, string>;

/**
 * Código de uso único fora do `FormBuilder`, uma casa por dígito, com colar e navegação pelo teclado. O valor é a string inteira (`"123456"`); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <OtpField label="Código de verificação" length={6} />
 */
export function OtpField(props: OtpFieldProps): ReactElement {
  return <OtpFieldRenderer {...useConventionalField<OtpFieldConfig, string>("otp", props, "")} />;
}
