import { useState, type ReactElement, type Ref } from "react";

import { Button } from "../../actions/button/button";
import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { useFieldInputProps } from "./field-input";

export type SecretFieldConfig = Extract<FieldConfig, { type: "secret" }>;

/**
 * Segredo só de escrita (chave de API, senha): um campo de senha, com
 * `revealable` opcional para um botão dentro da moldura que mostra e oculta o
 * que foi digitado. Vazio é `""`, como nos outros campos de texto; o
 * `FormBuilder` o guarda como `undefined`.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function SecretFieldRenderer({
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
}: FieldRendererProps<SecretFieldConfig>) {
  const { messages, icons } = useKit();
  // Só a exibição: o valor é o mesmo à vista ou oculto.
  const [revealed, setRevealed] = useState(false);
  const classNames = useFieldClassNames(config.classNames);
  const inputProps = useFieldInputProps(config.slotProps);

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
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        className={classNames?.box}
      >
        <Input
          {...fieldControlAttrs(config.loading)}
          id={id}
          ref={inputRef as Ref<HTMLInputElement>}
          name={config.name}
          type={revealed ? "text" : "password"}
          autoComplete={config.autoComplete ?? "new-password"}
          {...inputProps}
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          className={cn(fieldControlClass, classNames?.control)}
        />
        {config.revealable && (
          <Button
            disabled={disabled}
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.secretReveal}
            aria-pressed={revealed}
            // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
            className="mx-0.5 self-center md:size-8"
            onClick={() => setRevealed((current) => !current)}
          >
            {revealed ? icons.hide : icons.show}
          </Button>
        )}
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `SecretField`: a config do tipo `secret` mais o contrato de valor (string). */
export type SecretFieldProps = ConventionalProps<SecretFieldConfig, string>;

/**
 * Senha e segredos fora do `FormBuilder`, com o botão de mostrar e ocultar de `revealable`. O valor é a string; controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <SecretField label="Senha de acesso" revealable />
 */
export function SecretField(props: SecretFieldProps): ReactElement {
  return (
    <SecretFieldRenderer
      {...useConventionalField<SecretFieldConfig, string>("secret", props, "")}
    />
  );
}
