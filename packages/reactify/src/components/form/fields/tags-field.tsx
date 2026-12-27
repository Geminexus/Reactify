import {
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type { FieldConfig, FieldRendererProps, TagsFieldSlotProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useAnnounce } from "../../../lib/announcer";
import { mergeSlotProps } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { Combobox, ComboboxList } from "../../../primitives/combobox";
import { Input } from "../../../primitives/input";
import { Chip } from "../../content/chip/chip";
import { ListItem } from "../../data/list/list-item";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";
import { FieldPopup } from "./field-popup";

export type TagsFieldConfig = Extract<FieldConfig, { type: "tags" }>;

const DEFAULT_SEPARATORS: readonly string[] = [","];

/**
 * O único motivo de troca do texto que vem da digitação. Os demais são do
 * Combobox (ele apaga o texto ao escolher e ao fechar a lista): o texto é
 * estado do campo, e essas trocas não o mudam.
 */
const TYPED_REASON = "input-change";

/** Texto sem caixa nem acento, para filtrar as sugestões pelo que foi digitado. */
function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}

/** Parte o texto nos separadores e nas quebras de linha. */
function splitTags(text: string, separators: readonly string[]): string[] {
  let pieces = text.split(/\r?\n/);
  for (const separator of separators) {
    if (separator !== "") pieces = pieces.flatMap((piece) => piece.split(separator));
  }
  return pieces;
}

/** O que a tentativa de criar etiquetas deu: a lista nova, o que não entrou e o porquê. */
interface AddResult {
  tags: string[];
  added: string[];
  /** Os textos recusados, que ficam no campo para a pessoa corrigir. */
  rejected: string[];
  /** O motivo do primeiro recusado. */
  problem?: string;
}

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
  const { compareText, formatCount } = useFormat();
  const announce = useAnnounce();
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
  const { suggestions, max, transform, validate } = config;
  const allowCustom = config.allowCustom ?? true;
  const unique = config.unique ?? true;
  const separators = config.separators ?? DEFAULT_SEPARATORS;
  const [text, setText] = useState("");
  // O motivo do último texto recusado; some na próxima digitação.
  const [tagError, setTagError] = useState<string>();
  const [popupOpen, setPopupOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const localInput = useRef<HTMLInputElement>(null);
  const actions = useRef<ComboboxPrimitive.Root.Actions | null>(null);
  const highlighted = useRef<string | undefined>(undefined);

  const same = (a: string, b: string) => compareText(a, b) === 0;
  const full = max !== undefined && tags.length >= max;
  const locked = readonly || disabled;
  // As sugestões que ainda podem entrar: sem as repetidas e filtradas pelo
  // texto digitado (sem caixa nem acento). O filtro é do campo, para ele
  // saber quando não sobra nenhuma.
  const query = plain(text.trim());
  const available = (suggestions ?? []).filter(
    (suggestion) =>
      plain(suggestion).includes(query) && (!unique || !tags.some((tag) => same(tag, suggestion))),
  );
  // A lista abre com sugestões, fora do só leitura e do limite.
  const hasList = suggestions !== undefined && !locked && !full;
  // Com texto livre aceito, o painel sem sugestão some (nada a dizer); com só
  // as sugestões valendo, ele fica e diz que não achou.
  const listVisible = hasList && (available.length > 0 || !allowCustom);

  const commit = (next: readonly string[]) => onChange(next.length > 0 ? [...next] : undefined);

  /** Passa cada texto pelas regras do campo e junta os que entram às etiquetas atuais. */
  const tryAdd = (pieces: readonly string[]): AddResult => {
    const result: AddResult = { tags: [...tags], added: [], rejected: [] };
    const reject = (piece: string, problem: string) => {
      result.rejected.push(piece);
      result.problem ??= problem;
    };
    for (const piece of pieces) {
      const trimmed = piece.trim();
      if (trimmed === "") continue;
      let tag = (transform ? transform(trimmed) : trimmed).trim();
      if (tag === "") continue;
      if (max !== undefined && result.tags.length >= max) {
        reject(trimmed, messages.tagsMax(formatCount(max), max));
        continue;
      }
      if (!allowCustom) {
        // O texto igual a uma sugestão entra com a grafia dela.
        const match = (suggestions ?? []).find((suggestion) => same(suggestion, tag));
        if (match === undefined) {
          reject(trimmed, messages.tagNotAllowed(tag));
          continue;
        }
        tag = match;
      }
      const repeated = result.tags.some((existing) => (unique ? same(existing, tag) : false));
      if (repeated) {
        // Repetida no meio de uma lista colada só é ignorada; digitada, avisa.
        if (pieces.length === 1) reject(trimmed, messages.tagDuplicate(tag));
        continue;
      }
      const verdict = validate ? validate(tag, result.tags) : true;
      if (verdict !== true) {
        reject(
          trimmed,
          typeof verdict === "string" && verdict ? verdict : messages.tagInvalid(tag),
        );
        continue;
      }
      result.tags.push(tag);
      result.added.push(tag);
    }
    return result;
  };

  /** Cria as etiquetas dos textos dados; o recusado volta ao input, com o motivo. */
  const addTags = (pieces: readonly string[], rest = "") => {
    const result = tryAdd(pieces);
    if (result.added.length > 0) {
      commit(result.tags);
      announce(messages.tagAdded(result.added.join(", ")));
    }
    setText(
      [...result.rejected, rest].filter((piece) => piece !== "").join(`${separators[0] ?? ","} `),
    );
    setTagError(result.problem);
    if (result.problem) announce(result.problem, { politeness: "assertive" });
    return result;
  };

  const remove = (tag: string) => {
    commit(tags.filter((item) => item !== tag));
    announce(messages.tagRemoved(tag));
  };

  const onKeyDown = (event: BaseUIEvent<KeyboardEvent<HTMLInputElement>>) => {
    if (locked || event.nativeEvent.isComposing) return;
    const typed = text.trim();
    const closes = event.key === "Enter" || separators.includes(event.key);
    if (!closes) return;
    // Enter com uma sugestão destacada é do Combobox: escolhe a sugestão.
    const picking =
      popupOpen &&
      listVisible &&
      highlighted.current !== undefined &&
      available.includes(highlighted.current);
    if (event.key === "Enter" && picking) return;
    if (typed === "") {
      // Separador solto não vira texto; Enter no campo vazio envia o formulário.
      if (event.key !== "Enter") event.preventDefault();
      return;
    }
    event.preventDefault();
    event.preventBaseUIHandler();
    addTags([typed]);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (locked) return;
    const pasted = event.clipboardData.getData("text");
    const pieces = splitTags(pasted, separators);
    // Um texto só segue o colar comum (entra no input para a pessoa completar).
    if (pieces.filter((piece) => piece.trim() !== "").length < 2) return;
    event.preventDefault();
    addTags([text, ...pieces].slice(text.trim() === "" ? 1 : 0));
  };

  const shownError = tagError ? [tagError] : error;
  // O chip fica `compact`: vive dentro da moldura do campo.
  const chip = mergeSlotProps<TagsFieldSlotProps["chip"]>(
    { density: "compact", className: own?.chip },
    slotProps?.chip,
  );
  const listItem = slotProps?.listItem ?? {};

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
        open={popupOpen && listVisible}
        onClear={
          clearable && !locked && (tags.length > 0 || text !== "")
            ? () => {
                setText("");
                setTagError(undefined);
                if (tags.length > 0) {
                  commit([]);
                  announce(messages.tagRemoved(tags.join(", ")));
                }
              }
            : undefined
        }
        className={classNames?.box}
      >
        <Combobox<string, true>
          multiple
          actionsRef={actions}
          open={popupOpen && listVisible}
          items={available}
          filter={null}
          value={tags}
          onValueChange={(next: string[]) => {
            // Menos etiquetas: Backspace no input vazio ou o fechar de um chip.
            if (next.length < tags.length) {
              const gone = tags.filter((tag) => !next.includes(tag));
              commit(next);
              if (gone.length > 0) announce(messages.tagRemoved(gone.join(", ")));
              return;
            }
            // Sugestão escolhida: passa pelas mesmas regras do texto digitado.
            addTags(next.filter((tag) => !tags.includes(tag)));
          }}
          inputValue={text}
          onInputValueChange={(next, details) => {
            // Escolher uma sugestão já acerta o texto (`addTags`); fechar a lista não o apaga.
            if (details.reason !== TYPED_REASON) return;
            setTagError(undefined);
            // Separador que chega pelo texto (teclado do celular, ditado): fecha a etiqueta.
            const pieces = splitTags(next, separators);
            if (pieces.length > 1) addTags(pieces.slice(0, -1), pieces[pieces.length - 1]);
            else setText(next);
          }}
          onItemHighlighted={(item: string | undefined) => {
            highlighted.current = item;
          }}
          inputRef={inputRef as Ref<HTMLInputElement>}
          readOnly={readonly}
          disabled={disabled}
          onOpenChange={(open, details) => {
            // Sem sugestões (ou sem lugar para mais uma), não há lista a abrir.
            if (open && !hasList) {
              details.cancel();
              return;
            }
            setPopupOpen(open);
          }}
        >
          <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1.5 pe-1">
            {tags.map((tag, index) => (
              <ComboboxPrimitive.Chip
                // A posição entra na chave: sem `unique`, a mesma etiqueta pode repetir.
                key={`${index}:${tag}`}
                className="inline-flex max-w-full rounded-xl focus-visible:focus-outline"
              >
                <Chip
                  {...chip}
                  closable={!locked}
                  closeLabel={messages.removeOption(tag)}
                  onClose={() => {
                    remove(tag);
                    localInput.current?.focus();
                  }}
                >
                  {tag}
                </Chip>
              </ComboboxPrimitive.Chip>
            ))}
            <ComboboxPrimitive.Input
              render={<Input />}
              ref={localInput}
              {...fieldControlAttrs(config.loading)}
              autoComplete="off"
              {...inputProps}
              id={id}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onBlur={(event) => {
                // Sair do campo fecha a etiqueta em edição (o Tab cai aqui); o
                // foco que vai para a lista de sugestões não conta.
                const next = event.relatedTarget as HTMLElement | null;
                if (
                  !next?.closest("[data-slot=tags-field-popup]") &&
                  text.trim() !== "" &&
                  !locked
                ) {
                  addTags([text]);
                }
                onBlur();
              }}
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
          {suggestions !== undefined && (
            <FieldPopup
              slot="tags-field"
              anchor={box}
              inputRef={localInput}
              controls={{
                value: text,
                close: () => actions.current?.close(),
                clear: () => setText(""),
                focusInput: () => localInput.current?.focus(),
              }}
              // Com texto livre aceito, a lista sem sugestão some em vez de dizer "nada".
              empty={allowCustom ? undefined : messages.nothingFound}
              classNames={own}
            >
              <ComboboxList
                data-slot="tags-field-list"
                aria-labelledby={labelId(id)}
                className="[--density-row-padding-y:var(--density-option-padding-y)]"
              >
                {(suggestion: string) => (
                  <ComboboxPrimitive.Item
                    key={suggestion}
                    value={suggestion}
                    data-slot="tags-field-option"
                    className={cn(
                      "flex min-h-(--density-option-height) w-full cursor-default items-center rounded-sm px-2 outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
                      own?.option,
                    )}
                  >
                    <ListItem {...listItem} title={suggestion} />
                  </ComboboxPrimitive.Item>
                )}
              </ComboboxList>
            </FieldPopup>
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
