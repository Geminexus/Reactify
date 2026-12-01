import { useState, type Ref } from "react";
import { KeyRoundIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
  labelId,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";

type SecretConfig = Extract<FieldConfig, { type: "secret" }>;

/**
 * Segredo só de escrita (chave de API, senha). Com `configured`, mostra
 * "Definido" e o botão "Substituir"; o valor guardado nunca chega à tela.
 * Ao substituir, abre um campo de senha vazio; "Manter o atual" volta atrás e
 * tira o valor do formulário (`undefined` = não mexer no segredo).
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
  const { messages } = useKit();
  // Remontou já com valor novo (etapa do wizard, por exemplo): segue substituindo.
  const [replacing, setReplacing] = useState(() => typeof value === "string" && value !== "");
  const editing = !config.configured || replacing;

  if (!editing) {
    return (
      <FieldFrame id={id} label={config.label} help={config.help} error={error} labelMode="group">
        <FieldBox {...fieldBoxStyle(config)}>
          <div
            aria-labelledby={labelId(id)}
            role="group"
            className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3"
          >
            <span className="flex items-center gap-2 text-ui text-foreground">
              <KeyRoundIcon className="size-4 text-muted-foreground" aria-hidden />
              {messages.secretSet}
            </span>
            <Button
              variant="text"
              color="neutral"
              size="sm"
              className="h-11 md:h-8"
              onClick={() => setReplacing(true)}
            >
              {messages.secretReplace}
            </Button>
          </div>
        </FieldBox>
      </FieldFrame>
    );
  }

  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <div className="flex items-center gap-2">
        <FieldBox {...fieldBoxStyle(config)} className="flex-1">
          <Input
            {...fieldControlAttr}
            id={id}
            ref={inputRef as Ref<HTMLInputElement>}
            name={config.name}
            type="password"
            autoComplete="new-password"
            // Foco ao abrir a substituição: a pessoa acabou de pedir para digitar.
            autoFocus={replacing}
            value={typeof value === "string" ? value : ""}
            onChange={(event) =>
              onChange(event.target.value === "" ? undefined : event.target.value)
            }
            onBlur={onBlur}
            placeholder={config.placeholder}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, config.help, error)}
            className={fieldControlClass}
          />
        </FieldBox>
        {replacing && (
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
