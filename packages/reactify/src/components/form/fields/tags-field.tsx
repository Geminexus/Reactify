import { useRef, type ReactElement, type Ref } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";

import type { FieldConfig, FieldRendererProps, TagsFieldSlotProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { mergeSlotProps } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Combobox } from "../../../primitives/combobox";
import { Input } from "../../../primitives/input";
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
import { useFieldInputProps } from "./field-input";
import { TagChips, TagSuggestions, useTagsEditor } from "./tags-field-editor";

export type TagsFieldConfig = Extract<FieldConfig, { type: "tags" }>;

/**
 * Lista de textos livres, sobre o `Combobox` do Base UI em modo de várias
 * escolhas: cada etiqueta é um `Chip` com fechar, antes do input. Enter, os
 * `separators` (vírgula, por padrão) e sair do campo criam a etiqueta do
 * texto digitado; Backspace no input vazio tira a última, e as setas andam
 * entre as etiquetas; colar um texto com separadores ou quebras de linha
 * cria várias de uma vez. Com `suggestions`, a lista abre filtrada pelo
 * texto, sem as que já entraram; `allowCustom: false` aceita só elas.
 *
 * Cada texto passa pelo corte dos espaços, pelo `transform`, pelo limite
 * (`max`), pela repetição (`unique`, sem caixa nem acento) e pelo
 * `validate`. O recusado fica no input com o motivo no lugar do erro do
 * campo, até a próxima digitação. A entrada e a saída de cada etiqueta são
 * anunciadas ao leitor de tela.
 *
 * O formulário guarda `string[]` e, sem etiqueta, `undefined`.
 *
 * Partes: as da chave `Field` (`control` é o input) e as próprias
 * (`tagsFieldParts`, chave `TagsField`): `chip`, `popup`, `option` e `empty`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function TagsFieldRenderer({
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
}: FieldRendererProps<TagsFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const { classNames: own, slotProps } = useKitDefaults("TagsField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
  });
  const inputProps = useFieldInputProps(slotProps);
  const tags: string[] = Array.isArray(value)
    ? value.filter((tag): tag is string => typeof tag === "string")
    : [];
  const locked = Boolean(readonly || disabled);
  const editor = useTagsEditor({ config, tags, onChange, onBlur, locked });
  const { text, setText } = editor;
  const box = useRef<HTMLDivElement>(null);
  const localInput = useRef<HTMLInputElement>(null);
  const actions = useRef<ComboboxPrimitive.Root.Actions | null>(null);

  const shownError = editor.tagError ? [editor.tagError] : error;
  // O chip fica `compact`: vive dentro da moldura do campo.
  const chip = mergeSlotProps<TagsFieldSlotProps["chip"]>(
    { density: "compact", className: own?.chip },
    slotProps?.chip,
  );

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
      slotProps={slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        ref={box}
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        open={editor.open}
        onClear={
          clearable && !locked && (tags.length > 0 || text !== "") ? editor.clear : undefined
        }
        className={classNames?.box}
      >
        <Combobox<string, true>
          multiple
          actionsRef={actions}
          open={editor.open}
          items={editor.available}
          filter={null}
          value={tags}
          onValueChange={editor.onValueChange}
          inputValue={text}
          onInputValueChange={editor.onInputValueChange}
          onItemHighlighted={(item: string | undefined) => {
            editor.highlighted.current = item;
          }}
          inputRef={inputRef as Ref<HTMLInputElement>}
          readOnly={readonly}
          disabled={disabled}
          onOpenChange={editor.onOpenChange}
        >
          <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1.5 pe-1">
            <TagChips
              tags={tags}
              locked={locked}
              chip={chip}
              onRemove={editor.remove}
              inputRef={localInput}
            />
            <ComboboxPrimitive.Input
              render={<Input />}
              ref={localInput}
              {...fieldControlAttrs(config.loading)}
              autoComplete="off"
              {...inputProps}
              id={id}
              onKeyDown={editor.onKeyDown}
              onPaste={editor.onPaste}
              onBlur={editor.onInputBlur}
              aria-required={required || undefined}
              placeholder={
                tags.length > 0 ? undefined : (config.placeholder ?? messages.tagsPlaceholder)
              }
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(
                fieldControlClass,
                // Com etiquetas, o input parado e vazio não ocupa a linha (numa
                // linha estreita ele quebrava sozinho e deixava uma faixa vazia);
                // com foco ou texto, abre 4rem para digitar.
                text === "" && tags.length > 0
                  ? "flex-[1_1_0px] px-0 focus:flex-[1_1_4rem] focus:px-1"
                  : "flex-[1_1_4rem] px-1",
                classNames?.control,
              )}
            />
          </ComboboxPrimitive.Chips>
          {config.suggestions !== undefined && (
            <TagSuggestions
              id={id}
              anchor={box}
              inputRef={localInput}
              actions={actions}
              text={text}
              onClearText={() => setText("")}
              allowCustom={editor.allowCustom}
              classNames={own}
              listItem={slotProps?.listItem ?? {}}
            />
          )}
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}

// Vazio estável do campo convencional: o mesmo array a cada render.
const noTags: string[] = [];

/** Props do `TagsField`: a config do tipo `tags` mais o contrato de valor (`string[]`). */
export type TagsFieldProps = ConventionalProps<TagsFieldConfig, string[]>;

/**
 * Etiquetas de texto livre fora do `FormBuilder`: palavras-chave, e-mails de
 * convite, códigos. Controlado com `value`, não controlado com
 * `defaultValue`; o `onChange` recebe a lista (`string[]`).
 *
 * @example <TagsField label="Etiquetas" suggestions={["Frágil", "Urgente", "Presente"]} />
 */
export function TagsField(props: TagsFieldProps): ReactElement {
  return (
    <TagsFieldRenderer
      {...useConventionalField<TagsFieldConfig, string[]>("tags", props, noTags)}
    />
  );
}
