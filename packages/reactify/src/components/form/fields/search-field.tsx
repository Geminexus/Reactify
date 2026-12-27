import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react";

import type {
  FieldConfig,
  FieldRendererProps,
  SearchItem,
  SearchItemNativeProps,
  SearchItemState,
} from "../field-types";
import { assignRef } from "../../../lib/assign-ref";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { FieldBox, fieldBoxStyle, FieldFrame, labelId, useFieldClassNames } from "./field-frame";
import { SearchBackdrop } from "./search-backdrop";
import { groupEntries, SearchPopup, type SearchEntry } from "./search-options";
import {
  hasLabel,
  popupContent,
  popupControlsOf,
  searchCommit,
  searchInputProps,
  useAnnounceCount,
  useSearchOpen,
  useSearchQuery,
  useVisibleEntries,
} from "./search-field-state";
import { Input } from "../../../primitives/input";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFieldInputProps } from "./field-input";

export type SearchFieldConfig = Extract<FieldConfig, { type: "search" }>;

/** O que só o `SearchField` (fora do `FormBuilder`) passa ao renderizador. */
interface SearchFieldExtras {
  /** Enter sem sugestão destacada, com o texto aparado e não vazio. */
  onSubmit?: (text: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnFocus?: boolean;
  /** Campo solto: escolher sugestão sem `onSelect` nem `onSubmit` avisa em dev. */
  standalone?: boolean;
}

/**
 * O estado do campo de busca: o texto e o `query`, as sugestões visíveis, o
 * pedido de abrir e o aberto de fato, o conteúdo do painel e a escolha.
 */
function useSearchModel({
  config,
  value,
  onChange,
  disabled,
  readonly,
  onSubmit,
  open: openProp,
  onOpenChange,
  openOnFocus = false,
  standalone = false,
  debounce,
}: Pick<
  FieldRendererProps<SearchFieldConfig>,
  "config" | "value" | "onChange" | "disabled" | "readonly"
> &
  SearchFieldExtras & { debounce?: number }) {
  const { messages } = useKit();
  const where = `SearchField "${config.name}"`;
  const text = typeof value === "string" ? value : "";
  const loading = !!config.loading;
  const box = useRef<HTMLDivElement>(null);
  const localInput = useRef<HTMLInputElement>(null);
  const actions = useRef<AutocompletePrimitive.Root.Actions | null>(null);
  const highlighted = useRef<SearchEntry | undefined>(undefined);
  const { query, changeText, commitText, cancelPending } = useSearchQuery(
    config,
    onChange,
    debounce,
  );
  const visible = useVisibleEntries(config, text, where);
  const blocked = readonly || disabled;
  const panel = useSearchOpen({
    open: openProp,
    defaultOpen: !!config.defaultOpen,
    onOpenChange,
    openOnFocus,
    blocked,
    box,
  });
  // Limpar mostra o painel do campo vazio (as recentes, o cabeçalho).
  const clearText = () => (changeText(""), panel.request(true));
  const popupControls = popupControlsOf(text, actions, clearText, localInput);
  const close = popupControls.close;
  const { header, footer, emptyText, hasContent } = popupContent({
    config,
    controls: popupControls,
    onReturnFocus: panel.markReturn,
    messages,
    text,
    canSubmit: !!onSubmit,
    count: visible.length,
  });
  // O pedido de abrir vale só com algo a mostrar.
  const open = panel.requested && hasContent && !blocked;
  const { announceCount } = useAnnounceCount(
    open && !loading && query !== "",
    visible.length,
    query,
  );
  const { onItemRemove } = config;
  const remove =
    onItemRemove &&
    ((entry: SearchEntry) => {
      onItemRemove(entry.item);
      announceCount(visible.length - 1);
    });

  const { choose, onKeyDown } = searchCommit({
    config,
    commitText,
    onSubmit,
    standalone,
    where,
    close,
    closePanel: () => panel.request(false),
    cancelPending,
    canPick: () => open && highlighted.current !== undefined,
    removeHighlighted: () => {
      const entry = highlighted.current;
      if (!open || !remove || !entry?.removable) return false;
      remove(entry);
      return true;
    },
  });

  return {
    text,
    loading,
    box,
    localInput,
    actions,
    highlighted,
    query,
    changeText,
    visible,
    panel,
    clearText,
    popupControls,
    close,
    header,
    footer,
    emptyText,
    open,
    choose,
    remove,
    onKeyDown,
  };
}

/**
 * Busca de texto livre com sugestões, sobre o `Autocomplete` do Base UI. O
 * texto digitado é o valor e a busca: Enter sem sugestão destacada chama
 * `onSubmit` (no `FormBuilder`, envia o formulário). As sugestões são atalhos:
 * com `href`, o item é o link (`linkRenderer`); sem, `onSelect(item)`; sem
 * `onSelect`, o texto da sugestão preenche o campo e vai ao `onSubmit`. O
 * texto nunca é reescrito ao fechar o painel nem ao escolher.
 *
 * O painel abre só com algo a mostrar (sugestões, cabeçalho ou rodapé,
 * "Buscando…" com `loading`, ou o vazio padrão com texto e `onSubmit`) e se
 * ancora na moldura inteira. `onQueryChange` sai depois da pausa na digitação
 * (`debounce`, ou `KitDefaults.SearchField.debounce`; sem eles, o `Timing.debounce`, 300 ms); o texto vazio e
 * o Limpar saem na hora, e o Enter cancela o pendente.
 *
 * Partes: as da chave `Field` e as próprias (`searchFieldParts`, chave
 * `SearchField`): `popup`, `popupHeader`, `popupFooter`, `group` (o rótulo de
 * cada grupo), `option`, `media` (a casa da mídia), `remove` (o X da sugestão
 * que se tira), `empty` e `backdrop`. A altura mínima da
 * sugestão vem de `--density-option-height` e segue a densidade do `<html>`.
 *
 * Interno: usado pelo `FormBuilder` e pelo `SearchField`.
 *
 * @internal
 */
export function SearchFieldRenderer({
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
  onSubmit,
  open: openProp,
  onOpenChange,
  openOnFocus,
  standalone,
}: FieldRendererProps<SearchFieldConfig> & SearchFieldExtras) {
  const { messages, icons } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  // As classes, o `slotProps` e a pausa da chave `SearchField`, sob os da config.
  const defaults = useKitDefaults("SearchField", {
    className,
    classNames: config.classNames,
    slotProps: config.slotProps,
    debounce: config.debounce,
  });
  const own = defaults.classNames;
  const inputProps = useFieldInputProps(defaults.slotProps);
  const {
    text,
    loading,
    box,
    localInput,
    actions,
    highlighted,
    query,
    changeText,
    visible,
    panel,
    clearText,
    popupControls,
    close,
    header,
    footer,
    emptyText,
    open,
    choose,
    remove,
    onKeyDown,
  } = useSearchModel({
    config,
    value,
    onChange,
    disabled,
    readonly,
    onSubmit,
    open: openProp,
    onOpenChange,
    openOnFocus,
    standalone,
    debounce: defaults.debounce,
  });
  // O `ref` do formulário (e o do app) recebe o input visível, não o input
  // escondido do Base UI: o foco por código cai onde a pessoa digita, mostra
  // o contorno e o Enter chega ao `onSubmit`.
  const setInput = useCallback(
    (node: HTMLInputElement | null) => {
      localInput.current = node;
      assignRef(inputRef as Ref<HTMLInputElement> | undefined, node);
    },
    [localInput, inputRef],
  );
  const labelled = hasLabel(config.label);

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      labelMode={labelled ? "control" : "none"}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={defaults.className}
      classNames={classNames}
      slotProps={defaults.slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        ref={box}
        {...fieldBoxStyle(config)}
        // A lupa por padrão; `null` a tira.
        prependIcon={config.prependIcon === undefined ? icons.search : config.prependIcon}
        loading={loading}
        readonly={readonly}
        disabled={disabled}
        open={open}
        onClear={(config.clearable ?? true) && !readonly && text !== "" ? clearText : undefined}
        className={classNames?.box}
      >
        <AutocompletePrimitive.Root
          items={groupEntries(visible) as readonly SearchEntry[]}
          // Sem filtro do Base UI: as sugestões vêm filtradas (pelo app ou pelo kit).
          mode="none"
          value={text}
          onValueChange={(next, details) => {
            // O preenchimento ao escolher é do kit (`choose`), nunca do Base UI.
            if (details.reason !== "item-press") changeText(next);
          }}
          open={open}
          onOpenChange={panel.handleOpenChange}
          openOnInputClick
          autoHighlight={false}
          actionsRef={actions}
          onItemHighlighted={(entry: SearchEntry | undefined) => {
            highlighted.current = entry;
          }}
          itemToStringValue={(entry: SearchEntry) => entry.text}
          readOnly={readonly}
          disabled={disabled}
        >
          <AutocompletePrimitive.Input
            render={<Input />}
            ref={setInput}
            {...searchInputProps({
              id,
              config,
              loading,
              labelled,
              required,
              error,
              className: classNames?.control,
              messages,
            })}
            {...inputProps}
            onKeyDown={onKeyDown}
            onFocus={panel.onFocus}
            onBlur={() => (panel.onBlur(open), onBlur())}
          />
          <SearchPopup
            config={config}
            header={header}
            footer={footer}
            onReturnFocus={panel.markReturn}
            anchor={box}
            inputRef={localInput}
            controls={popupControls}
            empty={emptyText}
            classNames={own}
            labelledBy={labelled ? labelId(id) : undefined}
            label={labelled ? undefined : messages.search}
            query={query}
            listItem={defaults.slotProps?.listItem}
            onChoose={choose}
            onFollowLink={close}
            onRemove={remove}
          />
        </AutocompletePrimitive.Root>
        {config.backdrop === "content" && (
          <SearchBackdrop open={open} inputRef={localInput} className={own?.backdrop} />
        )}
      </FieldBox>
    </FieldFrame>
  );
}

type SearchItemsProps<T> = {
  /** Sugestões. Texto puro serve como sugestão de busca. */
  items?: readonly T[];
  /** Escolha de uma sugestão sem `href`. Sem ele, a sugestão preenche o campo e vai ao `onSubmit`. */
  onSelect?: (item: T) => void;
  /** Desenha o conteúdo de cada sugestão; o papel de opção e o teclado seguem do campo. */
  renderItem?: (item: T, state: SearchItemState) => ReactNode;
  /** Atributos e eventos de cada sugestão. */
  itemProps?: (item: T) => SearchItemNativeProps;
  /** Tirar uma sugestão com `removable` (o X da linha ou a tecla Delete); o app a tira de `items`. */
  onItemRemove?: (item: T) => void;
  /** `false` (padrão): os itens como vieram. `true`: o kit filtra pelo texto, sem caixa nem acento. */
  filter?: boolean | ((item: T, query: string) => boolean);
} & ([T] extends [SearchItem | string]
  ? { render?: never }
  : {
      /** Converte o registro do app na sugestão (o mesmo conversor da `List`). */
      render: (item: T) => SearchItem;
    });

/**
 * Props do `SearchField`. `T` é o item de `items`: `SearchItem`, texto ou o
 * registro do app, com `render` convertendo. O valor é o texto (limpar
 * entrega `undefined`).
 */
export type SearchFieldProps<T = SearchItem | string> = SearchFieldBaseProps & SearchItemsProps<T>;

/** As props do `SearchField` que não dependem do tipo do item. */
export interface SearchFieldBaseProps extends Omit<
  ConventionalProps<SearchFieldConfig, string | null>,
  | "label"
  | "items"
  | "onSelect"
  | "renderItem"
  | "itemProps"
  | "onItemRemove"
  | "filter"
  | "onSubmit"
> {
  /** Rótulo visível. Sem ele, o nome acessível é `messages.search` ("Buscar"). */
  label?: ReactNode;
  /**
   * Enter sem sugestão destacada, com o texto aparado e não vazio. Com ele, o
   * Enter não envia o `<form>` em volta.
   */
  onSubmit?: (text: string) => void;
  /** Painel aberto (controlado); abre de fato só com algo a mostrar. */
  open?: boolean;
  /**
   * Chamado a cada pedido de abrir ou fechar (digitação, ↓, Esc, clique fora).
   * Relata o pedido, não o aberto de fato (que sai em `data-open` na moldura):
   * o painel sem nada a mostrar fica fechado mesmo com o pedido de abrir. O
   * Limpar pede abrir (mostra o painel do campo vazio, como as buscas
   * recentes), mesmo depois de um Esc; o clique nele pode emitir `false` (o
   * foco que sai do input) e logo `true`.
   */
  onOpenChange?: (open: boolean) => void;
  /** Abre ao receber foco (pelo Tab também). Padrão `false`: abre no toque, na digitação e na ↓. */
  openOnFocus?: boolean;
}

/**
 * Campo de busca com sugestões fora do `FormBuilder`: o texto digitado é a
 * busca (Enter chama `onSubmit`) e as sugestões são atalhos. Com o painel,
 * `loading`, Limpar e a lupa de padrão; o conteúdo das sugestões e de onde
 * elas vêm ficam com o app (`items`, `onQueryChange`, `loading`).
 *
 * @example
 * <SearchField onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)} />
 */
export function SearchField<T = SearchItem | string>(props: SearchFieldProps<T>): ReactElement {
  const {
    items,
    render: toItem,
    onSelect,
    renderItem,
    itemProps,
    onItemRemove,
    filter,
    onSubmit,
    open,
    onOpenChange,
    openOnFocus,
    ...rest
  } = props as SearchFieldProps<T> & { render?: (item: T) => SearchItem };
  // O registro do app vira sugestão; a escolha devolve o registro. O
  // conversor vai por ref: o `render` em linha (recriado a cada render) não
  // refaz a conversão; só `items` novo refaz.
  const convert = useRef(toItem);
  useLayoutEffect(() => {
    convert.current = toItem;
  });
  const converting = toItem !== undefined;
  const { converted, origin } = useMemo(() => {
    const map = new Map<SearchItem | string, T>();
    const toSuggestion = convert.current;
    if (!items || !converting || !toSuggestion)
      return { converted: items as readonly (SearchItem | string)[], origin: map };
    const list = items.map((item) => {
      const next = toSuggestion(item);
      map.set(next, item);
      return next;
    });
    return { converted: list, origin: map };
  }, [items, converting]);
  const back = (item: SearchItem | string): T => (converting ? origin.get(item) : item) as T;
  const field = useConventionalField<SearchFieldConfig, string | null>(
    "search",
    {
      ...rest,
      items: converted,
      onSelect: onSelect && ((item: SearchItem | string) => onSelect(back(item))),
      renderItem:
        renderItem &&
        ((item: SearchItem | string, state: SearchItemState) => renderItem(back(item), state)),
      itemProps: itemProps && ((item: SearchItem | string) => itemProps(back(item))),
      onItemRemove: onItemRemove && ((item: SearchItem | string) => onItemRemove(back(item))),
      filter:
        typeof filter === "function"
          ? (item: SearchItem | string, query: string) => filter(back(item), query)
          : filter,
    } as ConventionalProps<SearchFieldConfig, string | null>,
    null,
  );
  return (
    <SearchFieldRenderer
      {...field}
      onSubmit={onSubmit}
      open={open}
      onOpenChange={onOpenChange}
      openOnFocus={openOnFocus}
      standalone
    />
  );
}
