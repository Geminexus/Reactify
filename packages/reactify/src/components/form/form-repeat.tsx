import { useContext, useId, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence } from "motion/react";
import { get, useFieldArray, useFormState, type FieldError } from "react-hook-form";

import { Button } from "../actions/button/button";
import { Card } from "../content/card/card";
import { errorId, FieldErrorText } from "./fields/field-frame";
import { controlId, FieldCell, FormStateContext } from "./form-field-cell";
import type { RepeatConfig } from "./form-sections";
import type { FormController } from "./use-form-controller";
import { useKit } from "../../lib/kit-provider";

/**
 * Seção repetível sobre o `useFieldArray`: cada item é um `Card` com título,
 * ações e o remover; os campos ficam em `nome.índice.campo`. O adicionar
 * some no `max` e o remover, no `min`. Adicionar leva o foco ao primeiro
 * campo do item novo (pelo próprio `useFieldArray`); remover o leva ao
 * primeiro campo do item anterior (ou do novo primeiro) e, sem item, ao
 * adicionar.
 */
export function RepeatEntry({
  controller,
  config,
  formId,
}: {
  controller: FormController;
  config: RepeatConfig;
  formId: string;
}) {
  const { messages, icons } = useKit();
  const { disabled, readonly } = useContext(FormStateContext);
  const { control } = controller.form;
  const { fields: items, append, remove } = useFieldArray({ control, name: config.name });
  const { errors } = useFormState({ control, name: config.name });
  const addRef = useRef<HTMLButtonElement>(null);
  const min = config.min ?? 0;
  // Só leitura não adiciona nem remove item; desabilitado mostra os botões apagados.
  const canAdd = !readonly && (config.max === undefined || items.length < config.max);
  const canRemove = !readonly && items.length > min;
  const firstField = config.fields[0]?.name;
  // Erro do array em si (o `min` do schema), não de um campo do item.
  const arrayError = get(errors, config.name) as (FieldError & { root?: FieldError }) | undefined;
  const arrayMessage = arrayError?.message ?? arrayError?.root?.message;
  const arrayId = controlId(formId, config.name);

  const removeAt = (index: number) => {
    // Desenha já sem o item, para o foco achar o campo que fica.
    flushSync(() => remove(index));
    const remaining = items.length - 1;
    if (remaining === 0 || firstField === undefined) {
      addRef.current?.focus();
      return;
    }
    const target = Math.max(index - 1, 0);
    document.getElementById(controlId(formId, `${config.name}.${target}.${firstField}`))?.focus();
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <RepeatItem
          key={item.id}
          title={config.renderItemTitle?.(index) ?? messages.repeatItemTitle(index + 1)}
          actions={
            <>
              {config.renderItemActions?.(index)}
              {canRemove && (
                <Button
                  variant="text"
                  color="neutral"
                  size="icon"
                  disabled={disabled}
                  aria-label={messages.removeItem(index + 1)}
                  onClick={() => removeAt(index)}
                >
                  {icons.delete}
                </Button>
              )}
            </>
          }
        >
          <div className="-mb-5 grid grid-cols-12 gap-x-4">
            {/* O item entra inteiro, sem a altura de cada campo crescer de 0. */}
            <AnimatePresence initial={false}>
              {config.fields.map((field) => (
                <FieldCell
                  key={field.name}
                  controller={controller}
                  field={field}
                  name={`${config.name}.${index}.${field.name}`}
                  formId={formId}
                />
              ))}
            </AnimatePresence>
          </div>
        </RepeatItem>
      ))}
      {arrayMessage && <FieldErrorText id={arrayId} error={[arrayMessage]} />}
      {canAdd && (
        <Button
          ref={addRef}
          variant="outlined"
          color="neutral"
          disabled={disabled}
          // O erro do array (o mínimo de itens) descreve o botão que o resolve.
          aria-describedby={arrayMessage ? errorId(arrayId) : undefined}
          prependIcon={icons.add}
          className="self-start"
          onClick={() => append({})}
        >
          {config.addLabel ?? messages.addItem}
        </Button>
      )}
    </div>
  );
}

/** Um item da seção repetível: grupo nomeado pelo título, num `Card` compacto. */
function RepeatItem({
  title,
  actions,
  children,
}: {
  title: ReactNode;
  actions: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId}>
      <Card density="compact">
        <div className="flex min-h-11 items-center justify-between gap-3 sm:min-h-9">
          <p id={titleId} className="min-w-0 text-ui font-medium text-foreground">
            {title}
          </p>
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        </div>
        {children}
      </Card>
    </div>
  );
}
