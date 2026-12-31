import { useEffect, useId, type ReactNode } from "react";

import type {
  FieldOption,
  FieldOptionRender,
  MentionsFieldPart,
  MentionsFieldSlotProps,
} from "../field-types";
import { optionKey, optionNameProps, optionSupport } from "../field-options";
import { ListItem } from "../../data/list/list-item";
import { useAnnounce } from "../../../lib/announcer";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent } from "../../../primitives/popover";
import type { SearchStatus } from "./autocomplete-field-data";
import { useAnnounceCount } from "./search-field-state";

// A lista de sugestões do `MentionsFieldRenderer`: um popover preso ao
// gatilho no texto, com um `listbox` que o `textarea` comanda pelo
// `aria-activedescendant` (o foco não sai do texto). Interno.

type ListItemSlot = Partial<MentionsFieldSlotProps["listItem"]>;

/** Onde a lista se prende: o retângulo do gatilho no texto. */
export interface MentionsAnchor {
  getBoundingClientRect: () => DOMRect;
}

function Suggestion({
  option,
  id,
  active,
  renderItem,
  listItem,
  className,
  onActive,
  onSelect,
}: {
  option: FieldOption;
  id: string;
  active: boolean;
  renderItem: FieldOptionRender | undefined;
  listItem: ListItemSlot;
  className: string | undefined;
  onActive: () => void;
  onSelect: () => void;
}) {
  const supportId = useId();
  const support = optionSupport(option);
  const disabled = !!option.disabled;
  // Com `textValue` (o nome da opção), a linha de apoio do item padrão segue
  // lida pela descrição, numa cópia escondida (o `ListItem` não dá o `id`).
  const describe = !renderItem && support !== undefined && option.textValue !== undefined;
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      {...optionNameProps(option, describe ? supportId : undefined)}
      data-slot="mentions-field-option"
      data-highlighted={active ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      onPointerMove={disabled ? undefined : onActive}
      onClick={disabled ? undefined : onSelect}
      className={cn(
        "flex min-h-(--density-option-height) w-full cursor-default items-center rounded-sm px-2 outline-hidden select-none data-disabled:cursor-not-allowed data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        // O item padrão (`ListItem` com `disabled`) esmaece só o título e
        // deixa o motivo legível; um `renderItem` próprio esmaece inteiro.
        renderItem && "data-disabled:opacity-50",
        className,
      )}
    >
      {renderItem ? (
        renderItem(option, { selected: false, active, disabled })
      ) : (
        <ListItem
          {...listItem}
          icon={option.icon}
          title={option.label}
          // O motivo do `disabled` toma o lugar da descrição.
          description={support}
          disabled={disabled}
        />
      )}
      {describe && (
        <span id={supportId} hidden>
          {support}
        </span>
      )}
    </li>
  );
}

export interface MentionsListProps {
  open: boolean;
  /** Fechar sem escolher (Esc, clique fora). */
  /** Fechar com Esc: a lista não reabre nesse gatilho. */
  onDismiss: () => void;
  /** O ponteiro ou o foco foi para fora da lista: `target` é onde. */
  onOutside: (target: EventTarget | null) => void;
  anchor: MentionsAnchor;
  listId: string;
  optionId: (index: number) => string;
  /** O texto digitado depois do gatilho: a contagem é anunciada uma vez por texto. */
  queryText: string;
  items: readonly FieldOption[];
  status: SearchStatus;
  activeIndex: number;
  onActive: (index: number) => void;
  onSelect: (option: FieldOption) => void;
  renderItem: FieldOptionRender | undefined;
  listItem: ListItemSlot;
  classNames: ClassNames<MentionsFieldPart> | undefined;
}

/** O texto da lista sem sugestões: buscando, erro da busca ou nada. */
function emptyText(
  status: SearchStatus,
  messages: ReturnType<typeof useKit>["messages"],
): ReactNode {
  if (status === "loading") return messages.searching;
  if (status === "error") return messages.searchError;
  return messages.nothingFound;
}

/**
 * A lista de sugestões, num popover preso ao gatilho: abre embaixo dele e
 * vira para cima sem espaço, sempre dentro da tela. O foco fica no texto; o
 * ponteiro escolhe sem tirá-lo de lá.
 *
 * @internal
 */
export function MentionsList({
  open,
  onDismiss,
  onOutside,
  anchor,
  listId,
  optionId,
  queryText,
  items,
  status,
  activeIndex,
  onActive,
  onSelect,
  renderItem,
  listItem,
  classNames,
}: MentionsListProps) {
  const { messages } = useKit();
  const announce = useAnnounce();
  const settled = open && status !== "loading";
  useAnnounceCount(settled, items.length, queryText);
  // O vazio e o erro da busca vão ao leitor de tela pela região viva do kit.
  const nothing = settled && items.length === 0;
  const failed = status === "error";
  useEffect(() => {
    if (nothing) announce(failed ? messages.searchError : messages.nothingFound);
  }, [nothing, failed, queryText, announce, messages]);
  // A sugestão em destaque fica à vista ao andar pelas setas.
  const activeId = open && items.length > 0 ? optionId(activeIndex) : undefined;
  useEffect(() => {
    if (activeId === undefined) return;
    document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);
  return (
    <Popover
      open={open}
      onOpenChange={(next, details) => {
        if (next) return;
        if (details.reason === "escape-key") onDismiss();
        else onOutside(details.event.target);
      }}
      modal={false}
    >
      <PopoverContent
        anchor={anchor}
        side="bottom"
        align="start"
        sideOffset={6}
        // O foco fica no texto: a lista é comandada de lá.
        initialFocus={false}
        finalFocus={false}
        aria-label={messages.mentionsSuggestions}
        data-slot="mentions-field-popup"
        // O ponteiro na lista não tira o foco (nem o cursor) do texto.
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          // Quem abre e fecha a lista é o teclado (digitar o gatilho, escolher,
          // Esc): pelo contrato de movimento, a troca é direta.
          "w-64 max-w-[calc(100vw-1rem)] gap-0 p-1 duration-0!",
          classNames?.popup,
        )}
      >
        {items.length === 0 ? (
          <p
            data-slot="mentions-field-empty"
            className={cn("m-0 px-2 py-1.5 text-ui text-muted-foreground", classNames?.empty)}
          >
            {emptyText(status, messages)}
          </p>
        ) : (
          <ul
            id={listId}
            role="listbox"
            aria-label={messages.mentionsSuggestions}
            className="m-0 flex max-h-60 list-none flex-col gap-0.5 overflow-y-auto p-0"
          >
            {items.map((option, index) => (
              <Suggestion
                key={optionKey(option.value)}
                id={optionId(index)}
                option={option}
                active={index === activeIndex}
                renderItem={renderItem}
                listItem={listItem}
                className={classNames?.option}
                onActive={() => {
                  if (index !== activeIndex) onActive(index);
                }}
                onSelect={() => onSelect(option)}
              />
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
