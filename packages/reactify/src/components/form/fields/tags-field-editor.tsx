import {
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type { TagsFieldSlotProps } from "../field-types";
import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { ComboboxList } from "../../../primitives/combobox";
import { Chip } from "../../content/chip/chip";
import { ListItem } from "../../data/list/list-item";
import { labelId } from "./field-frame";
import { FieldPopup } from "./field-popup";
import type { TagsFieldConfig } from "./tags-field";

type FieldPopupClassNames = NonNullable<ComponentProps<typeof FieldPopup>["classNames"]>;

// As regras, o estado de edição e os pedaços do `TagsFieldRenderer`. Interno.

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
export function splitTags(text: string, separators: readonly string[]): string[] {
  let pieces = text.split(/\r?\n/);
  for (const separator of separators) {
    if (separator !== "") pieces = pieces.flatMap((piece) => piece.split(separator));
  }
  return pieces;
}

/** O que a tentativa de criar etiquetas deu: a lista nova, o que não entrou e o porquê. */
export interface AddResult {
  tags: string[];
  added: string[];
  /** Os textos recusados, que ficam no campo para a pessoa corrigir. */
  rejected: string[];
  /** O motivo do primeiro recusado. */
  problem?: string;
}

/** As regras do campo que cada texto atravessa antes de virar etiqueta. */
export interface TagRules {
  suggestions: readonly string[] | undefined;
  max: number | undefined;
  transform: TagsFieldConfig["transform"];
  validate: TagsFieldConfig["validate"];
  allowCustom: boolean;
  unique: boolean;
  /** Dois textos são a mesma etiqueta (sem caixa nem acento, no locale). */
  same: (a: string, b: string) => boolean;
  messages: Pick<KitMessages, "tagsMax" | "tagNotAllowed" | "tagDuplicate" | "tagInvalid">;
  formatCount: (value: number) => string;
}

/** Passa cada texto pelas regras do campo e junta os que entram às etiquetas atuais. */
export function tryAddTags(
  pieces: readonly string[],
  tags: readonly string[],
  {
    suggestions,
    max,
    transform,
    validate,
    allowCustom,
    unique,
    same,
    messages,
    formatCount,
  }: TagRules,
): AddResult {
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
      reject(trimmed, typeof verdict === "string" && verdict ? verdict : messages.tagInvalid(tag));
      continue;
    }
    result.tags.push(tag);
    result.added.push(tag);
  }
  return result;
}

interface TagsEditorOptions {
  config: TagsFieldConfig;
  tags: string[];
  onChange: (value: string[] | undefined) => void;
  onBlur: () => void;
  locked: boolean;
}

/**
 * O estado de edição das etiquetas: o texto em digitação, o motivo do último
 * recusado, a lista de sugestões que ainda podem entrar, e o que cada gesto
 * faz (tecla, colar, sair do campo, escolher sugestão, fechar um chip).
 */
export function useTagsEditor({ config, tags, onChange, onBlur, locked }: TagsEditorOptions) {
  const { messages } = useKit();
  const { compareText, formatCount } = useFormat();
  const announce = useAnnounce();
  const { suggestions, max, transform, validate } = config;
  const allowCustom = config.allowCustom ?? true;
  const unique = config.unique ?? true;
  const separators = config.separators ?? DEFAULT_SEPARATORS;
  const [text, setText] = useState("");
  // O motivo do último texto recusado; some na próxima digitação.
  const [tagError, setTagError] = useState<string>();
  const [popupOpen, setPopupOpen] = useState(false);
  const highlighted = useRef<string | undefined>(undefined);

  const same = (a: string, b: string) => compareText(a, b) === 0;
  const full = max !== undefined && tags.length >= max;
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

  /** Cria as etiquetas dos textos dados; o recusado volta ao input, com o motivo. */
  const addTags = (pieces: readonly string[], rest = "") => {
    const result = tryAddTags(pieces, tags, {
      suggestions,
      max,
      transform,
      validate,
      allowCustom,
      unique,
      same,
      messages,
      formatCount,
    });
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

  const onInputBlur = (event: FocusEvent<HTMLInputElement>) => {
    // Sair do campo fecha a etiqueta em edição (o Tab cai aqui); o
    // foco que vai para a lista de sugestões não conta.
    const next = event.relatedTarget as HTMLElement | null;
    if (!next?.closest("[data-slot=tags-field-popup]") && text.trim() !== "" && !locked) {
      addTags([text]);
    }
    onBlur();
  };

  const onValueChange = (next: string[]) => {
    // Menos etiquetas: Backspace no input vazio ou o fechar de um chip.
    if (next.length < tags.length) {
      const gone = tags.filter((tag) => !next.includes(tag));
      commit(next);
      if (gone.length > 0) announce(messages.tagRemoved(gone.join(", ")));
      return;
    }
    // Sugestão escolhida: passa pelas mesmas regras do texto digitado.
    addTags(next.filter((tag) => !tags.includes(tag)));
  };

  const onInputValueChange = (next: string, details: { reason: string }) => {
    // Escolher uma sugestão já acerta o texto (`addTags`); fechar a lista não o apaga.
    if (details.reason !== TYPED_REASON) return;
    setTagError(undefined);
    // Separador que chega pelo texto (teclado do celular, ditado): fecha a etiqueta.
    const pieces = splitTags(next, separators);
    if (pieces.length > 1) addTags(pieces.slice(0, -1), pieces[pieces.length - 1]);
    else setText(next);
  };

  const onOpenChange = (open: boolean, details: { cancel: () => void }) => {
    // Sem sugestões (ou sem lugar para mais uma), não há lista a abrir.
    if (open && !hasList) {
      details.cancel();
      return;
    }
    setPopupOpen(open);
  };

  /** Limpa o texto em digitação e todas as etiquetas (o X do campo). */
  const clear = () => {
    setText("");
    setTagError(undefined);
    if (tags.length > 0) {
      commit([]);
      announce(messages.tagRemoved(tags.join(", ")));
    }
  };

  return {
    text,
    setText,
    tagError,
    allowCustom,
    available,
    open: popupOpen && listVisible,
    highlighted,
    remove,
    clear,
    onKeyDown,
    onPaste,
    onInputBlur,
    onValueChange,
    onInputValueChange,
    onOpenChange,
  };
}

interface TagChipsProps {
  tags: readonly string[];
  locked: boolean;
  chip: TagsFieldSlotProps["chip"];
  onRemove: (tag: string) => void;
  /** O input do campo, que recebe o foco depois de fechar um chip. */
  inputRef: RefObject<HTMLInputElement | null>;
}

/** Cada etiqueta como `Chip` com fechar, antes do input. */
export function TagChips({ tags, locked, chip, onRemove, inputRef }: TagChipsProps) {
  const { messages } = useKit();
  return (
    <>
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
              onRemove(tag);
              inputRef.current?.focus();
            }}
          >
            {tag}
          </Chip>
        </ComboboxPrimitive.Chip>
      ))}
    </>
  );
}

interface TagSuggestionsProps {
  id: string;
  anchor: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  actions: RefObject<ComboboxPrimitive.Root.Actions | null>;
  text: string;
  onClearText: () => void;
  /** Com texto livre aceito, a lista sem sugestão some em vez de dizer "nada". */
  allowCustom: boolean;
  classNames: (FieldPopupClassNames & { option?: string | undefined }) | undefined;
  listItem: NonNullable<TagsFieldSlotProps["listItem"]>;
}

/** O painel das sugestões, preso à moldura do campo. */
export function TagSuggestions({
  id,
  anchor,
  inputRef,
  actions,
  text,
  onClearText,
  allowCustom,
  classNames,
  listItem,
}: TagSuggestionsProps) {
  const { messages } = useKit();
  return (
    <FieldPopup
      slot="tags-field"
      anchor={anchor}
      inputRef={inputRef}
      controls={{
        value: text,
        close: () => actions.current?.close(),
        clear: onClearText,
        focusInput: () => inputRef.current?.focus(),
      }}
      // Com texto livre aceito, a lista sem sugestão some em vez de dizer "nada".
      empty={allowCustom ? undefined : messages.nothingFound}
      classNames={classNames}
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
              classNames?.option,
            )}
          >
            <ListItem {...listItem} title={suggestion} />
          </ComboboxPrimitive.Item>
        )}
      </ComboboxList>
    </FieldPopup>
  );
}
