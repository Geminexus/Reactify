import { useState, type Ref } from "react";

import { Button } from "../../actions/button/button";
import type { FieldConfig, FieldRendererProps } from "../field-types";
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

export type SecretFieldConfig = Extract<FieldConfig, { type: "secret" }>;

/**
 * Segredo só de escrita (chave de API, senha): um campo de senha, com
 * `revealable` opcional para um botão dentro da moldura que mostra e oculta o
 * que foi digitado. Vazio vira `undefined`.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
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
}: FieldRendererProps<SecretFieldConfig>) {
  const { messages, icons } = useKit();
  // Só a exibição: o valor é o mesmo à vista ou oculto.
  const [revealed, setRevealed] = useState(false);
  const classNames = useFieldClassNames(config.classNames);

  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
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
          autoComplete="new-password"
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value === "" ? undefined : event.target.value)}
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
