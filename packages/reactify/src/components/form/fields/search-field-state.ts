import {
  useEffect,
  useMemo,
  useRef,
  useState,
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
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useDebouncedCallback } from "../../../lib/use-debounced";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import type { KitDensity } from "../../../foundations/vocabulary";

/*
 * O estado e os comportamentos do `SearchField` (o texto e a busca, o painel,
 * a escolha e o Enter), fora do renderizador. Interno.
 */

type SearchFieldConfig = Extract<FieldConfig, { type: "search" }>;

/** O `data-slot` do painel (o do `FieldPopup`, com o prefixo do campo). */
const POPUP_SLOT = "search-field-popup";

/** Pausa padrão do `onQueryChange`, sem a chave `SearchField.debounce`. */
const DEFAULT_SEARCH_DEBOUNCE_MS = 250;

/**
 * O cabeçalho ou o rodapé resolvido com os controles: a função do app roda uma
 * vez por render, e o nó vai pronto ao `FieldPopup`.
 */
export function resolvePopupContent(
  content: FieldPopupContent | undefined,
  controls: FieldPopupControls,
): ReactNode {
  return typeof content === "function" ? content(controls) : content;
}

/** O nó resolvido tem algo a mostrar. */
export function hasNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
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
 * `commitText` (o preenchimento pela sugestão) grava e manda na hora, sem
 * pausa. `query` é o último texto enviado (o que gerou as sugestões).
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
  const commitText = (next: string) => {
    onChange(next === "" ? undefined : next);
    emitSoon.cancel();
    emitQuery(next.trim());
  };
  return { query, changeText, commitText, cancelPending: emitSoon.cancel };
}

/**
 * O pedido de abrir e fechar o painel (do Base UI ou o `open` controlado); o
 * campo o junta ao "algo a mostrar" para o aberto de fato. O clique no Limpar
 * (ou noutro ponto da moldura) não fecha; a saída do foco (Tab) fecha sempre.
 * O foco que volta ao input vindo do painel (Esc no cabeçalho) não reabre pelo
 * `openOnFocus`.
 */
export function useSearchOpen({
  open: openProp,
  defaultOpen,
  onOpenChange,
  openOnFocus,
  blocked,
  box,
  input,
}: {
  open?: boolean;
  defaultOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnFocus: boolean;
  blocked: boolean;
  box: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
}) {
  const [requested, request] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "SearchField.open",
  });
  // O painel fechou com o foco nele: o próximo foco, se for o input (a volta
  // do Esc ou do `close`), não reabre; se for outro elemento, a marca cai.
  const returning = useRef(false);
  const markReturn = () => {
    const doc = input.current?.ownerDocument;
    const focused = doc?.activeElement;
    if (!doc || !focused?.closest(`[data-slot="${POPUP_SLOT}"]`)) return;
    returning.current = true;
    doc.addEventListener(
      "focusin",
      (event) => {
        if (event.target !== input.current) returning.current = false;
      },
      { once: true },
    );
  };

  const handleOpenChange = (
    next: boolean,
    details: AutocompletePrimitive.Root.OpenChangeEventDetails,
  ) => {
    if (next && blocked) {
      details.cancel();
      return;
    }
    // O toque no Limpar (e no resto da moldura) não fecha o painel.
    const target = details.event?.target;
    if (
      !next &&
      details.reason === "outside-press" &&
      target instanceof Node &&
      box.current?.contains(target)
    ) {
      details.cancel();
      return;
    }
    if (!next) markReturn();
    request(next);
  };
  const onFocus = () => {
    const back = returning.current;
    returning.current = false;
    if (!openOnFocus || blocked || back) return;
    request(true);
  };
  // O pedido de abrir sem nada à vista não sobrevive à saída do campo.
  const onBlur = (open: boolean) => {
    if (!open) request(false);
  };
  return { requested, request, handleOpenChange, onFocus, onBlur };
}

/**
 * Anuncia a contagem de sugestões uma vez por `query` (o texto depois da
 * pausa), quando ela assenta: com `filter` local, a contagem que muda a cada
 * tecla não é lida. O vazio e o "Buscando…" o painel lê sozinho.
 */
export function useAnnounceCount(active: boolean, count: number, query: string) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const announce = useAnnounce();
  const announced = useRef<string | undefined>(undefined);
  useEffect(() => {
    // Fechado ou buscando: a próxima contagem que assentar é lida.
    if (!active) {
      announced.current = undefined;
      return;
    }
    if (count === 0 || announced.current === query) return;
    announced.current = query;
    announce(messages.suggestionCount(formatCount(count), count));
  }, [active, count, query, announce, messages, formatCount]);
}

/**
 * Escolher uma sugestão (sem `href`) e o Enter no input. Sem `onSelect`, a
 * sugestão preenche o campo e vai ao `onSubmit`. O Enter sem sugestão
 * destacada, com `onSubmit`, não envia o formulário: busca o texto aparado
 * (não vazio), cancela o `onQueryChange` pendente e fecha o painel.
 */
export function searchCommit({
  config,
  commitText,
  onSubmit,
  standalone,
  where,
  close,
  closePanel,
  cancelPending,
  canPick,
}: {
  config: SearchFieldConfig;
  /** Preenche o campo e manda o `query` na hora. */
  commitText: (text: string) => void;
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
    // Sem `onSelect`: a sugestão vira a busca. Sem texto (rótulo em nó sem
    // `textValue`), não há o que buscar.
    const term = entry.text.trim();
    if (term === "") {
      warnOnce(
        `${where}: a sugestão "${entry.id}" não tem texto para buscar; dê a ela \`textValue\` ou trate a escolha em \`onSelect\`.`,
      );
      return;
    }
    commitText(entry.text);
    if (onSubmit) onSubmit(term);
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

/**
 * A densidade do `ListItem` das sugestões, pela do campo (a prop ou o padrão
 * da chave `Field`): `comfortable` dá o item `default`; o resto, `compact`
 * (o visual padrão). O `slotProps.listItem.density` vence.
 */
export function useListDensity(config: SearchFieldConfig): KitDensity {
  const { density } = useKitDefaults("Field", { density: config.density });
  return density === "comfortable" ? "default" : "compact";
}

/**
 * O conteúdo do painel: o cabeçalho e o rodapé resolvidos (a função do app
 * roda uma vez por render), o vazio padrão e se há algo a mostrar.
 */
export function popupContent({
  config,
  controls,
  messages,
  text,
  canSubmit,
  count,
}: {
  config: SearchFieldConfig;
  controls: FieldPopupControls;
  messages: KitMessages;
  text: string;
  canSubmit: boolean;
  count: number;
}) {
  const header = resolvePopupContent(config.popupHeader, controls);
  const footer = resolvePopupContent(config.popupFooter, controls);
  const emptyText = emptyMessage(messages, !!config.loading, text, canSubmit);
  const hasContent = count > 0 || emptyText !== undefined || hasNode(header) || hasNode(footer);
  return { header, footer, emptyText, hasContent };
}
