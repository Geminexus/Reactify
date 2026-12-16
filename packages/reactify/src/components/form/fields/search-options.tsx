import { useId, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type {
  FieldConfig,
  FieldPopupControls,
  SearchFieldPart,
  SearchFieldSlotProps,
  SearchItem,
} from "../field-types";
import { FieldPopup } from "./field-popup";
import { ComboboxList } from "../../../primitives/combobox";
import { ListItem } from "../../data/list/list-item";
import { Highlight } from "../../content/highlight/highlight";
import { searchItems } from "../../../lib/collection";
import type { ClassNames } from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { mergeItemProps } from "../../../lib/item-props";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { OptionGroupLabel, optionGroupKey, type OptionGroup } from "./option-group";

type SearchFieldConfig = Extract<FieldConfig, { type: "search" }>;

/** Uma sugestão normalizada: o item do app e o que o kit lê dele. */
export interface SearchEntry {
  item: SearchItem | string;
  id: string;
  /** O texto: nome acessível, destaque e o que vai ao campo no preenchimento. */
  text: string;
  label: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  href?: string;
  group?: OptionGroup;
  disabled?: boolean | string;
  removable?: boolean;
}

/** Um grupo de sugestões (o formato de grupo do Base UI: `items`). */
export interface SearchEntryGroup {
  /** A chave do grupo (`optionGroupKey`); sem grupo, `""`. */
  key: string;
  label: OptionGroup | undefined;
  items: SearchEntry[];
}

export function toSearchEntry(item: SearchItem | string, where: string): SearchEntry {
  if (typeof item === "string") return { item, id: item, text: item, label: item };
  return {
    item,
    id: item.id,
    text: textOf(item.label, item.textValue, where) ?? "",
    label: item.label,
    description: item.description,
    media: item.media,
    href: item.href,
    group: item.group,
    disabled: item.disabled,
    removable: item.removable,
  };
}

/**
 * As sugestões que aparecem: todas com `filter` falso (o app já filtrou) ou o
 * texto vazio; com `true`, a busca do motor de dados no texto, sem caixa nem
 * acento (a mesma da `CommandPalette`); com função, o critério dela.
 */
export function visibleEntries(
  entries: readonly SearchEntry[],
  filter: SearchFieldConfig["filter"],
  text: string,
  locale: string,
): readonly SearchEntry[] {
  if (!filter || text.trim() === "") return entries;
  if (typeof filter === "function") return entries.filter((entry) => filter(entry.item, text));
  return searchItems(entries, text, { locale, search: { keys: ["text"] } });
}

/** Agrupa pelo `group`, na ordem da primeira aparição; sem nenhum `group`, a lista plana. */
export function groupEntries(
  entries: readonly SearchEntry[],
): readonly SearchEntry[] | SearchEntryGroup[] {
  if (!entries.some((entry) => entry.group !== undefined)) return entries;
  const groups = new Map<string, SearchEntryGroup>();
  for (const entry of entries) {
    const key = optionGroupKey(entry.group) ?? "";
    const group = groups.get(key);
    if (group) group.items.push(entry);
    else groups.set(key, { key, label: key === "" ? undefined : entry.group, items: [entry] });
  }
  return [...groups.values()];
}

function isGroup(node: SearchEntry | SearchEntryGroup): node is SearchEntryGroup {
  return Array.isArray((node as SearchEntryGroup).items);
}

// O estado da sugestão é do kit: o `itemProps` do app não o troca.
const optionOwnedKeys = ["id", "aria-selected", "aria-label", "data-highlighted"];

type ListItemSlot = SearchFieldSlotProps["listItem"];

/** O que toda sugestão da lista recebe do campo. */
interface OptionShared {
  query: string;
  renderItem?: SearchFieldConfig["renderItem"];
  itemProps?: SearchFieldConfig["itemProps"];
  listItem: Partial<ListItemSlot>;
  /** A parte `option`. */
  className?: string;
  /** A parte `media`: a casa de 32px da mídia do item padrão. */
  mediaClassName?: string;
  /** A parte `remove`: o X da sugestão que se tira. */
  removeClassName?: string;
  onChoose: (entry: SearchEntry) => void;
  onFollowLink: () => void;
  /** Tira a sugestão (`removable`); sem ele, nenhuma tem o X. */
  onRemove?: (entry: SearchEntry) => void;
}

/**
 * O X de uma sugestão, só para o ponteiro e o toque: o conteúdo de um `option`
 * não tem controles próprios para o leitor de tela, e o teclado usa o Delete
 * (`aria-keyshortcuts` na opção). O clique nele não escolhe a sugestão, e o
 * apertar não tira o foco do campo.
 */
function RemoveOption({
  onRemove,
  text,
  className,
}: {
  onRemove: () => void;
  text: string;
  className?: string;
}) {
  const { messages, icons } = useKit();
  return (
    <span
      aria-hidden
      data-slot="search-field-remove"
      title={messages.removeItem(text)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onRemove();
      }}
      className={cn(
        "ms-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground md:size-8 [&>svg]:size-4",
        className,
      )}
    >
      {icons.clear}
    </span>
  );
}

/** Uma sugestão: o papel e o teclado são do Base UI; o desenho, do `renderItem` ou do kit. */
function SearchOption({
  entry,
  query,
  renderItem,
  itemProps,
  listItem,
  className,
  mediaClassName,
  removeClassName,
  onChoose,
  onFollowLink,
  onRemove,
}: OptionShared & { entry: SearchEntry }) {
  const { linkRenderer: renderLink } = useKit();
  const supportId = useId();
  const disabled = !!entry.disabled;
  const href = disabled ? undefined : entry.href;
  // O motivo do `disabled` toma o lugar da descrição e é lido junto do item.
  const support = typeof entry.disabled === "string" ? entry.disabled : entry.description;
  const remove = entry.removable && onRemove ? () => onRemove(entry) : undefined;
  const kit = {
    "aria-keyshortcuts": remove && "Delete",
    "aria-label": entry.text || undefined,
    "aria-describedby": support === undefined ? undefined : supportId,
    onClick: (event: BaseUIEvent<MouseEvent<HTMLElement>>) => {
      if (disabled) return;
      // O link navega sozinho; o Base UI não fecha o painel nele, o kit fecha.
      if (href !== undefined) {
        onFollowLink();
        return;
      }
      // Sem o preenchimento do Base UI: o kit decide o que a escolha faz.
      event.preventBaseUIHandler();
      onChoose(entry);
    },
  };
  const own = mergeItemProps(kit, itemProps?.(entry.item), optionOwnedKeys);
  const draw = (highlighted: boolean) =>
    renderItem ? (
      renderItem(entry.item, { highlighted, query })
    ) : (
      <ListItem
        {...listItem}
        // A mídia numa casa de 32px: ícone, avatar e miniatura alinham o texto.
        media={
          !entry.media ? undefined : (
            <span
              data-slot="search-field-media"
              className={cn(
                "flex size-8 items-center justify-center overflow-hidden rounded-md [&>img]:size-full [&>img]:object-cover [&>svg]:size-5 [&>svg]:text-muted-foreground",
                mediaClassName,
              )}
            >
              {entry.media}
            </span>
          )
        }
        title={
          typeof entry.label === "string" ? (
            <Highlight text={entry.label} query={query} />
          ) : (
            entry.label
          )
        }
        textValue={entry.text}
        description={support}
        // O `ListItem` esmaece só o título: o motivo fica legível.
        disabled={disabled}
      />
    );
  return (
    <AutocompletePrimitive.Item
      value={entry}
      disabled={disabled}
      {...own}
      data-slot="search-field-option"
      className={cn(
        "flex min-h-(--density-option-height) w-full cursor-default items-center rounded-sm px-2 text-inherit no-underline outline-hidden select-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        renderItem && "data-disabled:opacity-50",
        own.className,
        className,
      )}
      render={(props, state) => {
        const content = (
          <>
            {draw(state.highlighted)}
            {support !== undefined && (
              <span id={supportId} hidden>
                {support}
              </span>
            )}
            {remove && (
              <RemoveOption onRemove={remove} text={entry.text} className={removeClassName} />
            )}
          </>
        );
        // O link do app recebe o papel `option` e o teclado do Base UI.
        return href !== undefined ? (
          renderLink(href, content, props as unknown as LinkRenderProps)
        ) : (
          <div {...props}>{content}</div>
        );
      }}
    />
  );
}

/**
 * A lista de sugestões do `SearchField` (o painel em volta é o `FieldPopup`):
 * plana ou em grupos, com o rótulo de cada grupo (`group`).
 *
 * @internal
 */
export function SearchOptionList({
  labelledBy,
  label,
  classNames,
  listItem,
  ...shared
}: Omit<OptionShared, "listItem"> & {
  /** O `slotProps.listItem` do campo, da sugestão (a densidade vem do `<html>`). */
  listItem?: Partial<ListItemSlot>;
  /** Id do rótulo do campo, que dá nome à lista; sem rótulo, `label`. */
  labelledBy?: string;
  label?: string;
  classNames?: ClassNames<"group" | "media" | "remove">;
}) {
  const renderOption = (entry: SearchEntry) => (
    <SearchOption
      key={entry.id}
      entry={entry}
      listItem={listItem ?? {}}
      mediaClassName={classNames?.media}
      removeClassName={classNames?.remove}
      {...shared}
    />
  );
  return (
    <ComboboxList
      data-slot="search-field-list"
      aria-labelledby={labelledBy}
      aria-label={label}
      // No celular, a lista vai até a altura disponível; a partir de `md`, até
      // 24rem (o padrão do primitivo, 18rem menos o campo, cortava a 3ª sugestão
      // com mídia).
      className="[--density-row-padding-y:var(--density-option-padding-y)] max-h-[calc(var(--available-height)---spacing(2))] md:max-h-[min(--spacing(96),calc(var(--available-height)---spacing(2)))]"
    >
      {(node: SearchEntry | SearchEntryGroup) =>
        isGroup(node) ? (
          <AutocompletePrimitive.Group key={`group:${node.key}`} items={node.items}>
            {node.label !== undefined && (
              <AutocompletePrimitive.GroupLabel
                data-slot="search-field-group"
                className={cn("px-2 py-1.5 text-meta text-muted-foreground", classNames?.group)}
              >
                <OptionGroupLabel group={node.label} />
              </AutocompletePrimitive.GroupLabel>
            )}
            <AutocompletePrimitive.Collection>{renderOption}</AutocompletePrimitive.Collection>
          </AutocompletePrimitive.Group>
        ) : (
          renderOption(node)
        )
      }
    </ComboboxList>
  );
}

/**
 * O painel do `SearchField`: o `FieldPopup` (âncora, cabeçalho, rodapé e
 * vazio) com a lista de sugestões.
 *
 * @internal
 */
export function SearchPopup({
  config,
  header,
  footer,
  anchor,
  inputRef,
  controls,
  onReturnFocus,
  empty,
  classNames,
  ...list
}: Omit<Parameters<typeof SearchOptionList>[0], "renderItem" | "itemProps" | "className"> & {
  config: SearchFieldConfig;
  /** O cabeçalho e o rodapé já resolvidos (a função do app roda uma vez por render). */
  header: ReactNode;
  footer: ReactNode;
  anchor: RefObject<HTMLElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  controls: FieldPopupControls;
  /** O painel devolve o foco ao input (o `FieldPopup` chama logo antes do foco). */
  onReturnFocus?: () => void;
  empty?: ReactNode;
  classNames?: ClassNames<SearchFieldPart>;
}) {
  return (
    <FieldPopup
      slot="search-field"
      anchor={anchor}
      inputRef={inputRef}
      header={header}
      footer={footer}
      controls={controls}
      onReturnFocus={onReturnFocus}
      empty={empty}
      classNames={classNames}
    >
      <SearchOptionList
        {...list}
        classNames={classNames}
        renderItem={config.renderItem}
        itemProps={config.itemProps}
        className={classNames?.option}
      />
    </FieldPopup>
  );
}
