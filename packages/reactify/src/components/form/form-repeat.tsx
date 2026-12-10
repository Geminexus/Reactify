import { useContext, useId, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence } from "motion/react";
import { get, useFieldArray, useFormState, useWatch, type FieldError } from "react-hook-form";

import { Button } from "../actions/button/button";
import { Card, type CardProps } from "../content/card/card";
import { errorId, FieldErrorText } from "./fields/field-frame";
import { newAppRepeatItem, newRepeatItem, normalizeRepeatItem } from "./empty-text";
import { controlId, FieldCell, FormStateContext } from "./form-field-cell";
import type { RepeatConfig } from "./form-sections";
import { cloneValue } from "./repeat-values";
import type { FormGridController } from "./use-form-controller";
import { mergeSlotProps } from "../../lib/customization";
import { cn } from "../../lib/utils";
import { useKit } from "../../lib/kit-provider";

/** As classes das partes da seção repetível (`repeatItem`, `repeatItemTitle`, `repeatAdd`, `grid` e `sectionToggle` do `FormBuilder`). */
export interface RepeatClassNames {
  item?: string;
  title?: string;
  add?: string;
  grid?: string;
  sectionToggle?: string;
}

/**
 * Seção repetível sobre o `useFieldArray`: cada item é um `Card` com título,
 * ações e o remover; os campos ficam em `nome.índice.campo`. O adicionar
 * some no `max` e o remover, no `min`. Adicionar leva o foco ao primeiro
 * campo do item novo (pelo próprio `useFieldArray`); remover o leva ao
 * primeiro campo do item anterior (ou do novo primeiro) e, sem item, ao
 * adicionar. Duplicar e mover (`sortable`, ou pelas ações do item) mantêm o
 * foco no item: o `key` é o id do `useFieldArray`, então o item e o foco
 * acompanham a troca de posição.
 */
export function RepeatEntry({
  controller,
  config,
  formId,
  classNames,
  cardProps,
}: {
  controller: FormGridController;
  config: RepeatConfig;
  formId: string;
  classNames?: RepeatClassNames;
  /** O `slotProps.repeatItemCard` do formulário. */
  cardProps?: Partial<CardProps>;
}) {
  const { messages, icons } = useKit();
  const { disabled, readonly } = useContext(FormStateContext);
  const { control } = controller.form;
  const {
    fields: items,
    append,
    remove,
    insert,
    move,
  } = useFieldArray({ control, name: config.name });
  const { errors } = useFormState({ control, name: config.name });
  // O item (para o título e as ações) só acompanha a digitação se alguém o usa.
  const watched = useWatch({
    control,
    name: config.name,
    disabled: !config.renderItemTitle && !config.renderItemActions,
  }) as unknown[] | undefined;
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

  const focusFirstField = (index: number) => {
    if (firstField === undefined) return;
    document.getElementById(controlId(formId, `${config.name}.${index}.${firstField}`))?.focus();
  };

  const removeAt = (index: number) => {
    if (!canRemove || disabled) return;
    // Desenha já sem o item, para o foco achar o campo que fica.
    flushSync(() => remove(index));
    if (items.length === 1 || firstField === undefined) {
      addRef.current?.focus();
      return;
    }
    focusFirstField(Math.max(index - 1, 0));
  };

  const duplicateAt = (index: number) => {
    if (!canAdd || disabled) return;
    const copy = copyOfItem(controller, config, index);
    flushSync(() => insert(index + 1, copy, { shouldFocus: false }));
    focusFirstField(index + 1);
  };

  const moveItem = (from: number, to: number) => {
    const target = Math.min(Math.max(to, 0), items.length - 1);
    if (readonly || disabled || target === from) return;
    const active = document.activeElement;
    flushSync(() => move(from, target));
    // O item muda de lugar no DOM e pode largar o foco: volta ao controle que o
    // tinha; se ele sumiu (o primeiro item não tem "subir"), vai ao primeiro campo.
    if (active instanceof HTMLElement && active !== document.body && active.isConnected) {
      if (document.activeElement !== active) active.focus();
    } else {
      focusFirstField(target);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((entry, index) => {
        const item = (watched?.[index] ?? {}) as Record<string, unknown>;
        const rendered = config.renderItemTitle?.({ index, item });
        const defaultTitle = messages.repeatItemTitle(index + 1);
        // O nome dos botões é o título em texto; título de elemento cai no padrão.
        const titleText =
          typeof rendered === "string" || typeof rendered === "number"
            ? String(rendered)
            : defaultTitle;
        return (
          <RepeatItem
            key={entry.id}
            title={rendered ?? defaultTitle}
            className={classNames?.item}
            titleClassName={classNames?.title}
            cardProps={cardProps}
            actions={
              <RepeatItemActions
                config={config}
                index={index}
                item={item}
                titleText={titleText}
                count={items.length}
                canRemove={canRemove}
                canMove={config.sortable === true && !readonly}
                disabled={disabled}
                onDuplicate={duplicateAt}
                onMove={moveItem}
                onRemove={removeAt}
              />
            }
          >
            <div
              data-slot="form-builder-grid"
              className={cn("-mb-5 grid grid-cols-12 gap-x-4", classNames?.grid)}
            >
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
        );
      })}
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
          className={cn("self-start", classNames?.add)}
          onClick={() => append(newItemFor(controller, config))}
        >
          {config.addLabel ?? messages.addItem}
        </Button>
      )}
    </div>
  );
}

// O item novo; no form do app (`FormSections`), o `newItem` com o texto que falta como `""`.
function newItemFor(controller: FormGridController, config: RepeatConfig) {
  return controller.appForm ? newAppRepeatItem(config) : newRepeatItem(config);
}

// A cópia do item entra pela mesma normalização do item novo; do arquivo, só o que já subiu.
function copyOfItem(controller: FormGridController, config: RepeatConfig, index: number) {
  const current = controller.form.getValues(`${config.name}.${index}`) as unknown;
  return normalizeRepeatItem(config, cloneValue(current), {
    keepOnlyUploaded: true,
    keepEmptyText: controller.appForm,
  });
}

/** As ações do item: as do app (`renderItemActions`), subir e descer (`sortable`) e remover. */
function RepeatItemActions({
  config,
  index,
  item,
  titleText,
  count,
  canRemove,
  canMove,
  disabled,
  onDuplicate,
  onMove,
  onRemove,
}: {
  config: RepeatConfig;
  index: number;
  item: Record<string, unknown>;
  titleText: string;
  count: number;
  canRemove: boolean;
  canMove: boolean;
  disabled: boolean;
  onDuplicate: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}) {
  const { messages, icons } = useKit();
  return (
    <>
      {config.renderItemActions?.({
        index,
        item,
        duplicate: () => onDuplicate(index),
        move: (to) => onMove(index, to),
        remove: () => onRemove(index),
      })}
      {canMove && (
        <MoveButtons
          title={titleText}
          disabled={disabled}
          canUp={index > 0}
          canDown={index < count - 1}
          onMove={(to) => onMove(index, to)}
          index={index}
        />
      )}
      {canRemove && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          disabled={disabled}
          aria-label={messages.removeItem(titleText)}
          onClick={() => onRemove(index)}
        >
          {icons.delete}
        </Button>
      )}
    </>
  );
}

/** Subir e descer o item (`sortable`); o primeiro não sobe e o último não desce. */
function MoveButtons({
  title,
  disabled,
  canUp,
  canDown,
  index,
  onMove,
}: {
  title: string;
  disabled: boolean;
  canUp: boolean;
  canDown: boolean;
  index: number;
  onMove: (to: number) => void;
}) {
  const { messages, icons } = useKit();
  return (
    <>
      {canUp && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          disabled={disabled}
          aria-label={messages.moveItemUp(title)}
          onClick={() => onMove(index - 1)}
        >
          {icons.moveUp}
        </Button>
      )}
      {canDown && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          disabled={disabled}
          aria-label={messages.moveItemDown(title)}
          onClick={() => onMove(index + 1)}
        >
          {icons.moveDown}
        </Button>
      )}
    </>
  );
}

/** Um item da seção repetível: grupo nomeado pelo título, num `Card` compacto. */
function RepeatItem({
  title,
  actions,
  children,
  className,
  titleClassName,
  cardProps,
}: {
  title: ReactNode;
  actions: ReactNode;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  cardProps?: Partial<CardProps>;
}) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId}>
      {/* O `Card` fica `compact` de propósito: o item repetido é um sub-bloco do
        bloco do formulário. Os campos dentro dele seguem a densidade da subárvore,
        porque a densidade do `Card` não passa para dentro. */}
      <Card {...mergeSlotProps<CardProps>({ density: "compact", className }, cardProps)}>
        <div className="flex min-h-11 items-center justify-between gap-3 sm:min-h-9">
          <p
            id={titleId}
            data-slot="form-builder-repeat-item-title"
            className={cn("min-w-0 text-ui font-medium text-foreground", titleClassName)}
          >
            {title}
          </p>
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        </div>
        {children}
      </Card>
    </div>
  );
}
