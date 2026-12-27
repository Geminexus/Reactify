import type { CSSProperties, ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Textarea } from "../../../primitives/textarea";
import {
  counterOver,
  counterText,
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { useFieldInputProps } from "./field-input";

export type TextareaFieldConfig = Extract<FieldConfig, { type: "textarea" }>;

/**
 * Texto longo; cresce com o conteúdo (`field-sizing`). `rows` é a altura
 * mínima, em linhas (o `field-sizing` faz o navegador ignorar o atributo
 * `rows`, então a altura sai de `min-height`), e `maxRows` a máxima, com
 * rolagem depois dela. Cada linha é `1lh` mais o padding vertical (`py-2`,
 * 1rem no total); `--rows` e `--max-rows` alimentam as classes de altura, que
 * o `classNames.control` troca.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function TextareaFieldRenderer({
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
}: FieldRendererProps<TextareaFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const inputProps = useFieldInputProps(config.slotProps);
  const clearable = useFieldClearable(config.clearable);
  const text = typeof value === "string" ? value : "";
  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      counter={counterText(messages, config.counter, text)}
      counterOver={counterOver(config.counter, text)}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        onClear={clearable && !readonly && text !== "" ? () => onChange("") : undefined}
        className={classNames?.box}
      >
        <Textarea
          {...fieldControlAttrs(config.loading)}
          // O teclado do celular mostra "Enviar" na tecla; o `slotProps.input` vence.
          enterKeyHint={config.submitOnEnter ? "send" : undefined}
          {...inputProps}
          id={id}
          ref={inputRef as Ref<HTMLTextAreaElement>}
          name={config.name}
          rows={config.rows ?? 4}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onKeyDown={(event) => {
            const submit = config.submitOnEnter;
            if (!submit || event.defaultPrevented || readonly) return;
            // Shift+Enter quebra a linha; o Enter que fecha uma composição
            // (IME, `keyCode` 229 no Safari) escolhe a palavra, não envia.
            if (event.key !== "Enter" || event.shiftKey) return;
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            if (typeof submit === "function") submit(event.currentTarget.value);
            else event.currentTarget.form?.requestSubmit();
          }}
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { ...config, error })}
          // As linhas vão em variáveis e a altura sai de classes, para o
          // `classNames.control` do consumidor poder trocá-las.
          style={
            {
              "--rows": config.rows,
              "--max-rows": config.maxRows,
            } as CSSProperties
          }
          // Sem `rows`, 94px + o fio da moldura = os 96px de sempre. Com
          // `maxRows`, a rolagem entra quando o texto passa da altura máxima.
          className={cn(
            fieldControlClass,
            config.rows === undefined ? "min-h-23.5" : "min-h-[calc(var(--rows)*1lh+1rem)]",
            config.maxRows !== undefined &&
              "max-h-[calc(var(--max-rows)*1lh+1rem)] overflow-y-auto",
            classNames?.control,
          )}
        />
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `TextareaField`: a config do tipo `textarea` mais o contrato de valor (string). */
export type TextareaFieldProps = ConventionalProps<TextareaFieldConfig, string>;

/**
 * Texto de várias linhas fora do `FormBuilder`, com o desenho do campo `textarea` do formulário. Controlado com `value`, não controlado com `defaultValue`; o `onChange` recebe a string.
 *
 * Com `submitOnEnter`, Enter envia e Shift+Enter quebra a linha.
 *
 * @example <TextareaField label="Observações" rows={4} defaultValue="Entregar após as 14h." />
 */
export function TextareaField(props: TextareaFieldProps): ReactElement {
  return (
    <TextareaFieldRenderer
      {...useConventionalField<TextareaFieldConfig, string>("textarea", props, "")}
    />
  );
}
