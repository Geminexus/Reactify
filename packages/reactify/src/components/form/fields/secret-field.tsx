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
  labelId,
  useFieldClassNames,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";

type SecretConfig = Extract<FieldConfig, { type: "secret" }>;

/**
 * Segredo só de escrita (chave de API, senha). Com `configured`, mostra
 * "Definido" e o botão "Substituir"; o valor guardado nunca chega à tela.
 * Ao substituir, abre um campo de senha vazio; "Manter o atual" volta atrás e
 * tira o valor do formulário (`undefined` = não mexer no segredo).
 * Com `revealable`, um botão dentro da moldura mostra e oculta o que foi
 * digitado; "Substituir" e "Manter o atual" são botões `text`.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`); o `control` é o input da edição (no "Definido" não há).
 */
export function SecretField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<SecretConfig>) {
  const { messages, icons } = useKit();
  // Remontou já com valor novo (etapa do wizard, por exemplo): segue substituindo.
  const [replacing, setReplacing] = useState(() => typeof value === "string" && value !== "");
  const editing = !config.configured || replacing;
  // Só a exibição: o valor é o mesmo à vista ou oculto.
  const [revealed, setRevealed] = useState(false);
  const classNames = useFieldClassNames(config.classNames);

  if (!editing) {
    return (
      <FieldFrame
        id={id}
        label={config.label}
        hint={config.hint}
        error={error}
        labelMode="group"
        classNames={classNames}
      >
        <FieldBox {...fieldBoxStyle(config)} readonly={config.readonly} className={classNames?.box}>
          <div
            aria-labelledby={labelId(id)}
            aria-busy={config.loading || undefined}
            role="group"
            className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3"
          >
            <span className="flex items-center gap-2 text-ui text-foreground">
              <KitIcon name="secret" className="text-muted-foreground [&_svg]:size-4!" />
              {messages.secretSet}
            </span>
            {/* Só leitura: nada a substituir. */}
            {!config.readonly && (
              <Button
                variant="text"
                color="neutral"
                size="sm"
                className="h-11 md:h-8"
                onClick={() => setReplacing(true)}
              >
                {messages.secretReplace}
              </Button>
            )}
          </div>
        </FieldBox>
      </FieldFrame>
    );
  }

  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      classNames={classNames}
    >
      <div className="flex items-center gap-2">
        <FieldBox
          {...fieldBoxStyle(config)}
          readonly={config.readonly}
          className={cn("flex-1", classNames?.box)}
        >
          <Input
            {...fieldControlAttrs(config.loading)}
            id={id}
            ref={inputRef as Ref<HTMLInputElement>}
            name={config.name}
            type={revealed ? "text" : "password"}
            autoComplete="new-password"
            readOnly={config.readonly}
            // Foco ao abrir a substituição: a pessoa acabou de pedir para digitar.
            autoFocus={replacing}
            value={typeof value === "string" ? value : ""}
            onChange={(event) =>
              onChange(event.target.value === "" ? undefined : event.target.value)
            }
            onBlur={onBlur}
            placeholder={config.placeholder}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, { hint: config.hint, error })}
            className={cn(fieldControlClass, classNames?.control)}
          />
          {config.revealable && (
            <Button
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
        {config.configured && replacing && !config.readonly && (
          <Button
            variant="text"
            color="neutral"
            onClick={() => {
              onChange(undefined);
              setReplacing(false);
            }}
          >
            {messages.secretKeep}
          </Button>
        )}
      </div>
    </FieldFrame>
  );
}
