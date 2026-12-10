import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { Autocomplete as AutocompletePrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type { FieldConfig, FieldPopupContent, FieldPopupControls } from "../field-types";
import { describedBy, fieldControlAttrs, fieldControlClass } from "./field-frame";
import { toSearchEntry, visibleEntries, type SearchEntry } from "./search-options";
import { useAnnounce } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useDebouncedCallback } from "../../../lib/use-debounced";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/*
 * O estado e os comportamentos do `SearchField` (o texto e a busca, o painel,
 * a escolha e o Enter), fora do renderizador. Interno.
 */

type SearchFieldConfig = Extract<FieldConfig, { type: "search" }>;

/** Pausa padrão do `onQueryChange`, sem a chave `SearchField.debounce`. */
const DEFAULT_SEARCH_DEBOUNCE_MS = 250;

/**
 * Janela em que o foco que volta ao input, depois de fechar o painel com o
 * foco nele (Esc no cabeçalho), não o reabre pelo `openOnFocus`.
 */
const FOCUS_RETURN_MS = 300;

/** O cabeçalho ou o rodapé (em nó ou em função) tem algo a mostrar. */
export function hasPopupContent(config: SearchFieldConfig, controls: FieldPopupControls): boolean {
  return [config.popupHeader, config.popupFooter].some((content: FieldPopupContent) => {
    const node = typeof content === "function" ? content(controls) : content;
    return node !== undefined && node !== null && node !== false;
  });
}

/** Os controles do conteúdo em função do painel: o texto, fechar, apagar e focar o input. */
export function popupControlsOf(
  text: string,
  actions: RefObject<AutocompletePrimitive.Root.Actions | null>,
  clearText: () => void,
  input: RefObject<HTMLInputElement | null>,
): FieldPopupControls {
  const focusInput = () => input.current?.focus();
  return {
    value: text,
    close: () => actions.current?.close(),
    clear: () => {
      clearText();
      focusInput();
    },
    focusInput,
  };
}

/** As sugestões normalizadas e, com `filter`, filtradas pelo texto. */
export function useVisibleEntries(config: SearchFieldConfig, text: string, where: string) {
  const { locale } = useKit();
  const { items, filter } = config;
  const entries = useMemo(
    () => (items ?? []).map((item) => toSearchEntry(item, where)),
    [items, where],
  );
  return visibleEntries(entries, filter, text, locale);
}

/** Os atributos do input da busca: o teclado de busca, o nome sem rótulo e a descrição. */
export function searchInputProps({
  id,
  config,
  loading,
  labelled,
  required,
  error,
  className,
  messages,
}: {
  id: string;
  config: SearchFieldConfig;
  loading: boolean;
  labelled: boolean;
  required: boolean;
  error?: string[];
  className?: string;
  messages: KitMessages;
}) {
  return {
    ...fieldControlAttrs(loading),
    id,
    type: "search",
    enterKeyHint: "search" as const,
    autoComplete: "off",
    "aria-label": labelled ? undefined : messages.search,
    "aria-required": required || undefined,
    placeholder: config.placeholder ?? messages.searchPlaceholder,
    "aria-invalid": !!error || undefined,
    "aria-describedby": describedBy(id, { hint: config.hint, error }),
    className: cn(
      fieldControlClass,
      // O `scrollIntoView` do app para abaixo da app bar presa.
      "scroll-mt-[var(--shell-sticky-top,0px)] [&::-webkit-search-cancel-button]:appearance-none",
      className,
    ),
  };
}

/**
 * O texto e a busca: `changeText` grava o valor (vazio, `undefined`) e manda
 * o texto aparado ao `onQueryChange` depois da pausa; o vazio sai na hora.
 * `query` é o último texto enviado (o que gerou as sugestões).
 */
export function useSearchQuery(
  config: SearchFieldConfig,
  onChange: (value: unknown) => void,
  debounce = DEFAULT_SEARCH_DEBOUNCE_MS,
) {
  const [query, setQuery] = useState("");
  const emitQuery = (next: string) => {
    setQuery(next);
    config.onQueryChange?.(next);
  };
  const emitSoon = useDebouncedCallback(emitQuery, debounce);
  const changeText = (next: string) => {
    onChange(next === "" ? undefined : next);
    const term = next.trim();
    if (term === "") {
      emitSoon.cancel();
      emitQuery("");
    } else emitSoon(term);
  };
  return { query, changeText, cancelPending: emitSoon.cancel };
}

/**
 * Abrir e fechar o painel. O pedido (do Base UI ou o `open` controlado) vale
 * só com algo a mostrar e fora do `readonly` e do `disabled`. Fechar pelo
 * Limpar (ou outro ponto da moldura) é cancelado; fechar com o foco no painel
 * marca a volta do foco ao input, que não reabre pelo `openOnFocus`.
 */
export function useSearchOpen({
  open: openProp,
  defaultOpen,
  onOpenChange,
  openOnFocus,
  blocked,
  hasContent,
  box,
  input,
}: {
  open?: boolean;
  defaultOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnFocus: boolean;
  blocked: boolean;
  hasContent: boolean;
  box: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
}) {
  const [requested, setRequested] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "SearchField.open",
  });
  // Até quando o foco que volta ao input não reabre o painel.
  const focusReturnUntil = useRef(0);
  const open = requested && hasContent && !blocked;

  const handleOpenChange = (
    next: boolean,
    details: AutocompletePrimitive.Root.OpenChangeEventDetails,
  ) => {
    if (next && blocked) {
      details.cancel();
      return;
    }
    if (!next) {
      // O Limpar e o resto da moldura não fecham o painel.
      const event = details.event as unknown as Partial<FocusEvent> | undefined;
      const target = event?.relatedTarget ?? event?.target;
      if (target instanceof Node && target !== input.current && box.current?.contains(target)) {
        details.cancel();
        return;
      }
      const focused = input.current?.ownerDocument.activeElement;
      if (focused && focused !== input.current && !box.current?.contains(focused)) {
        focusReturnUntil.current = Date.now() + FOCUS_RETURN_MS;
      }
    }
    setRequested(next);
  };
  const onFocus = () => {
    if (!openOnFocus || blocked || Date.now() < focusReturnUntil.current) return;
    setRequested(true);
  };
  // O pedido de abrir sem nada à vista não sobrevive à saída do campo.
  const onBlur = () => {
    if (!open) setRequested(false);
  };
  return { open, handleOpenChange, onFocus, onBlur, close: () => setRequested(false) };
}

/** Anuncia a contagem de sugestões, depois da pausa (o vazio e o "Buscando…" o painel lê sozinho). */
export function useAnnounceCount(active: boolean, count: number) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const announce = useAnnounce();
  useEffect(() => {
    if (!active || count === 0) return;
    announce(messages.suggestionCount(formatCount(count), count));
  }, [active, count, announce, messages, formatCount]);
}

/**
 * Escolher uma sugestão (sem `href`) e o Enter no input. Sem `onSelect`, a
 * sugestão preenche o campo e vai ao `onSubmit`. O Enter sem sugestão
 * destacada, com `onSubmit`, não envia o formulário: busca o texto aparado
 * (não vazio), cancela o `onQueryChange` pendente e fecha o painel.
 */
export function searchCommit({
  config,
  onChange,
  onSubmit,
  standalone,
  where,
  close,
  closePanel,
  cancelPending,
  canPick,
}: {
  config: SearchFieldConfig;
  onChange: (value: unknown) => void;
  onSubmit?: (text: string) => void;
  standalone: boolean;
  where: string;
  close: () => void;
  closePanel: () => void;
  cancelPending: () => void;
  /** Há sugestão destacada no painel aberto: o Enter é dela. */
  canPick: () => boolean;
}) {
  const choose = (entry: SearchEntry) => {
    close();
    if (config.onSelect) {
      config.onSelect(entry.item);
      return;
    }
    // Sem `onSelect`: a sugestão vira a busca.
    cancelPending();
    onChange(entry.text === "" ? undefined : entry.text);
    if (onSubmit) onSubmit(entry.text);
    else if (standalone) {
      warnOnce(
        `${where}: a sugestão escolhida só preencheu o campo; passe \`onSubmit\` para buscar o texto ou \`onSelect\` para tratar a escolha.`,
      );
    }
  };

  const onKeyDown = (event: BaseUIEvent<KeyboardEvent<HTMLInputElement>>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    // Com uma sugestão destacada, o Enter a escolhe (o Base UI clica nela).
    if (canPick()) return;
    // Sem `onSubmit`, o Enter segue: envia o formulário em volta.
    if (!onSubmit) return;
    event.preventDefault();
    event.preventBaseUIHandler();
    cancelPending();
    const term = event.currentTarget.value.trim();
    closePanel();
    if (term !== "") onSubmit(term);
  };

  return { choose, onKeyDown };
}

/** O vazio padrão: "Buscando…" com `loading` ou, com texto e `onSubmit`, o convite ao Enter. */
export function emptyMessage(
  messages: KitMessages,
  loading: boolean,
  text: string,
  canSubmit: boolean,
): string | undefined {
  if (loading) return messages.searching;
  const typed = text.trim();
  return typed !== "" && canSubmit ? messages.searchNoSuggestions(typed) : undefined;
}

/** O rótulo é visível (não vazio). */
export function hasLabel(label: ReactNode): boolean {
  return label !== undefined && label !== null && label !== false && label !== "";
}
