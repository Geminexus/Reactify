import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";

import type { FieldConfig, FieldOption, MentionSource } from "../field-types";
import { normalizeOptions, optionText } from "../field-options";
import { warnOnce } from "../../../lib/dev-warning";
import {
  editMentions,
  findMentionQuery,
  foldMentionText,
  parseMentions,
  serializeMentions,
  type MentionQuery,
  type ParsedMentions,
} from "../../../lib/mentions";
import { useRemoteSearch, type SearchStatus } from "./autocomplete-field-data";

// O estado do `MentionsFieldRenderer`: o texto à vista e as menções lidos do
// valor, a consulta sob o cursor, as sugestões dela e o teclado. Interno.

export type MentionsFieldConfig = Extract<FieldConfig, { type: "mentions" }>;

/** As sugestões de cada gatilho: o `options` é o `@`, e os `triggers` somam e vencem. */
function sourcesOf(config: MentionsFieldConfig): Record<string, MentionSource> {
  return {
    ...(config.options === undefined ? null : { "@": config.options }),
    ...config.triggers,
  };
}

/** As opções de uma lista fixa que casam com a consulta: as que começam por ela vêm antes. */
function matchOptions(source: readonly FieldOption[] | readonly string[], query: string) {
  const options = normalizeOptions<never>(source);
  const wanted = foldMentionText(query.trim());
  if (wanted === "") return options;
  const ranked: { option: FieldOption; rank: number }[] = [];
  for (const option of options) {
    const label = foldMentionText(optionText(option, "MentionsField"));
    const at = label.indexOf(wanted);
    if (at === -1) continue;
    // Começo do rótulo, começo de uma palavra dele, ou o meio.
    ranked.push({ option, rank: at === 0 ? 0 : /\s/.test(label[at - 1] as string) ? 1 : 2 });
  }
  return ranked.sort((a, b) => a.rank - b.rank).map((entry) => entry.option);
}

function sameQuery(a: MentionQuery | null, b: MentionQuery | null): boolean {
  return (
    a === b || (!!a && !!b && a.start === b.start && a.text === b.text && a.trigger === b.trigger)
  );
}

const noOptions: readonly FieldOption[] = [];

/** As sugestões da consulta: filtradas da lista fixa, ou vindas da função do gatilho. */
function useMentionOptions(
  sources: Record<string, MentionSource>,
  query: MentionQuery | null,
): { items: readonly FieldOption[]; status: SearchStatus } {
  const source = query ? sources[query.trigger] : undefined;
  const loader = typeof source === "function" ? source : undefined;
  // As respostas valem para a menção que as pediu: outra menção começa vazia.
  const mentionKey = query && loader ? `${query.trigger}:${query.start}` : null;
  const [found, setFound] = useState<{ key: string | null; items: readonly FieldOption[] }>({
    key: null,
    items: noOptions,
  });
  const asked = useRef(mentionKey);
  useEffect(() => {
    asked.current = mentionKey;
  });
  const search = useRemoteSearch(loader, (items) => setFound({ key: asked.current, items }));
  const queryText = query?.text;
  useEffect(() => {
    if (mentionKey === null || queryText === undefined) {
      search.cancel();
      return;
    }
    // Logo depois do gatilho busca já; a digitação espera a pausa.
    if (queryText === "") search.search("");
    else search.searchSoon(queryText);
    // As funções do `search` leem refs: a identidade delas não pede busca nova.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mentionKey, queryText]);
  const fixed = useMemo(
    () =>
      query && source && typeof source !== "function"
        ? matchOptions(source, query.text)
        : noOptions,
    [query, source],
  );
  if (loader === undefined) return { items: fixed, status: "done" };
  return { items: found.key === mentionKey ? found.items : noOptions, status: search.status };
}

export interface MentionsEditorInput {
  config: MentionsFieldConfig;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  /** Só leitura ou desabilitado: a lista não abre. */
  locked: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

/**
 * O editor de menções sobre um `textarea` controlado. O valor (com a
 * marcação) é lido a cada render: o texto à vista vai ao `textarea` e as
 * menções, ao realce. Cada edição leva as menções junto (`editMentions`) e
 * devolve o valor com a marcação.
 */
export function useMentionsEditor({
  config,
  value,
  onChange,
  onBlur,
  locked,
  textareaRef,
}: MentionsEditorInput) {
  const listId = useId();
  const sources = sourcesOf(config);
  const triggerKey = Object.keys(sources).join("\n");
  const triggers = useMemo(() => (triggerKey === "" ? [] : triggerKey.split("\n")), [triggerKey]);
  if (triggers.length === 0) {
    warnOnce(
      `MentionsField "${config.name}": sem \`options\` nem \`triggers\`, o campo não sugere ninguém. Passe \`options\` (as sugestões do "@") ou use o \`textarea\`.`,
    );
  }
  const raw = typeof value === "string" ? value : "";
  const parsed = useMemo(() => parseMentions(raw, { triggers }), [raw, triggers]);

  const [query, setQuery] = useState<MentionQuery | null>(null);
  // O gatilho que a pessoa fechou com Esc: fica fechado até ela sair dele.
  const dismissed = useRef<number | null>(null);
  // O cursor que a conta da edição pede (menção apagada inteira, menção escolhida).
  const pendingCaret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const area = textareaRef.current;
    if (pendingCaret.current === null || !area) return;
    area.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  /** Atualiza a consulta sob o cursor (`null`: sem cursor parado no texto). */
  const track = (model: ParsedMentions, caret: number | null) => {
    const found = caret === null || locked ? null : findMentionQuery(model, caret, triggers);
    if (found?.start !== dismissed.current) dismissed.current = null;
    const next = dismissed.current === null ? found : null;
    setQuery((current) => (sameQuery(current, next) ? current : next));
  };

  const { items, status } = useMentionOptions(sources, query);
  // Sem o que mostrar e já com espaço na consulta, não é mais um nome: fecha.
  const open =
    query !== null && !(items.length === 0 && status !== "loading" && /\s/.test(query.text));

  const activeKey = query ? `${query.trigger}:${query.start}:${query.text}` : "";
  const [active, setActive] = useState({ key: "", index: 0 });
  const firstEnabled = Math.max(
    0,
    items.findIndex((item) => !item.disabled),
  );
  const activeIndex =
    active.key === activeKey ? Math.min(active.index, Math.max(0, items.length - 1)) : firstEnabled;
  const setActiveIndex = (index: number) => setActive({ key: activeKey, index });

  const emit = (model: ParsedMentions) => onChange(serializeMentions(model, triggers));

  /** Escreve a menção da opção no lugar da consulta. */
  const select = (option: FieldOption) => {
    if (!query || option.disabled) return;
    const label = optionText(option, "MentionsField");
    const end = query.start + query.trigger.length + query.text.length;
    const shown = query.trigger + label;
    const rest = parsed.text.slice(end);
    // Um espaço depois da menção, a não ser que o texto já tenha um ali.
    const space = /^\s/.test(rest) ? "" : " ";
    const shift = shown.length + space.length - (end - query.start);
    emit({
      text: parsed.text.slice(0, query.start) + shown + space + rest,
      mentions: [
        ...parsed.mentions.filter((mention) => mention.end <= query.start),
        {
          trigger: query.trigger,
          value: String(option.value),
          label,
          start: query.start,
          end: query.start + shown.length,
        },
        ...parsed.mentions
          .filter((mention) => mention.start >= end)
          .map((mention) => ({
            ...mention,
            start: mention.start + shift,
            end: mention.end + shift,
          })),
      ],
    });
    pendingCaret.current = query.start + shown.length + 1;
    dismissed.current = null;
    setQuery(null);
  };

  /** Fecha sem marcar o gatilho: o próximo movimento do cursor decide de novo. */
  const close = () => setQuery(null);

  /** Fecha com Esc: fica fechado enquanto a pessoa seguir nesse gatilho. */
  const dismiss = () => {
    if (query) dismissed.current = query.start;
    setQuery(null);
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const area = event.target;
    const collapsed = area.selectionStart === area.selectionEnd;
    const edit = editMentions(parsed, area.value, collapsed ? area.selectionStart : null);
    if (edit.caret !== null) pendingCaret.current = edit.caret;
    emit(edit);
    // No meio de uma composição (IME), a lista espera a palavra fechar.
    const composing = (event.nativeEvent as InputEvent).isComposing === true;
    track(edit, composing || !collapsed ? null : (edit.caret ?? area.selectionStart));
  };

  /** O cursor mudou de lugar (clique, setas, fim de composição). */
  const handleSelect = () => {
    const area = textareaRef.current;
    // Com uma edição a caminho, o texto do DOM ainda não é o lido: ela mesma atualiza.
    if (!area || area.value !== parsed.text) return;
    const focused = area.ownerDocument.activeElement === area;
    track(
      parsed,
      focused && area.selectionStart === area.selectionEnd ? area.selectionStart : null,
    );
  };

  /** O teclado da lista aberta. Devolve `true` quando a tecla foi da lista. */
  const handleListKey = (event: KeyboardEvent<HTMLTextAreaElement>): boolean => {
    if (!open || event.nativeEvent.isComposing || event.keyCode === 229) return false;
    const move = (step: number) => {
      if (items.length === 0) return false;
      // Pula as sugestões que não se escolhem; dá a volta nas pontas.
      let index = activeIndex;
      for (let tries = 0; tries < items.length; tries += 1) {
        index = (index + step + items.length) % items.length;
        if (!items[index]?.disabled) break;
      }
      setActiveIndex(index);
      return true;
    };
    if (event.key === "ArrowDown") return move(1);
    if (event.key === "ArrowUp") return move(-1);
    if (event.key === "Escape") {
      dismiss();
      return true;
    }
    if (event.key === "Enter" || (event.key === "Tab" && !event.shiftKey)) {
      const option = items[activeIndex];
      if (!option || option.disabled || event.altKey || event.ctrlKey || event.metaKey)
        return false;
      select(option);
      return true;
    }
    return false;
  };

  const handleBlur = () => {
    setQuery(null);
    onBlur();
  };

  return {
    parsed,
    query: open ? query : null,
    items,
    status,
    activeIndex,
    setActiveIndex,
    select,
    dismiss,
    close,
    listId,
    optionId: (index: number) => `${listId}-${index}`,
    handleChange,
    handleSelect,
    handleListKey,
    handleBlur,
  };
}
