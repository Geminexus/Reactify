import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";

import { checkboxShapeClass } from "../../../lib/checkbox-shape";
import { searchItems } from "../../../lib/collection";
import type { ClassNames } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import { Checkbox } from "../../../primitives/checkbox";
import { ScrollBar } from "../../../primitives/scroll-area";
import { Highlight } from "../../content/highlight/highlight";
import { List } from "../../data/list/list";
import { ListItem } from "../../data/list/list-item";
import { ListItemDescription, ListItemMedia, ListItemTitle } from "../../data/list/list-item-parts";
import { TextField } from "../fields/text-field";
import type { TransferListItem, TransferListPart } from "./transfer-list";

// Uma das duas listas da `TransferList`: o cabeçalho (marcar todos, título e
// contagem), a busca e a `List` do kit dentro da caixa que rola. Interno.

/** O lado da lista: `available` (o que dá para escolher) ou `chosen` (o valor). */
export type TransferSide = "available" | "chosen";

/** Um item já lido: o id, o nome em texto e se está travado (`disabled`). */
export interface TransferEntry {
  id: string;
  text: string;
  item: TransferListItem;
  locked: boolean;
}

interface TransferPaneProps {
  side: TransferSide;
  title: string;
  /** Todos os itens deste lado, na ordem. */
  entries: readonly TransferEntry[];
  /** Os ids marcados (dos dois lados; o lado olha só os dele). */
  checked: ReadonlySet<string>;
  onCheck: (ids: readonly string[], checked: boolean) => void;
  /**
   * Move um item direto (Enter ou duplo clique). Devolve se moveu;
   * `focusDestination` pede o foco no item, do outro lado.
   */
  onMoveOne: (id: string, options: { focusDestination: boolean }) => boolean;
  /** A ordem nova deste lado (só o lado escolhido, com `reorderable`). */
  onReorder?: ((ids: string[]) => void) | undefined;
  searchable: boolean;
  disabled: boolean;
  readonly: boolean;
  loading: boolean;
  emptyText: string;
  classNames: ClassNames<TransferListPart> | undefined;
}

const CHECK = "[data-transfer-check]";
const HANDLE = "[data-slot=list-item-handle]";
const ROW = "[data-slot=list-item]";

// As casas de uma coluna (as caixas ou as alças), fora as linhas que estão
// saindo e as caixas travadas.
function cellsOf(list: HTMLElement, column: string): HTMLElement[] {
  return Array.from(list.querySelectorAll<HTMLElement>(column)).filter(
    (cell) => !cell.hasAttribute("data-disabled") && cell.closest("[data-presence=exit]") === null,
  );
}

interface RowProps {
  entry: TransferEntry;
  checked: boolean;
  /** A caixa desta linha é a parada de Tab da lista. */
  tabStop: boolean;
  /** Dá para marcar e mover (fora do `readonly`). */
  interactive: boolean;
  disabled: boolean;
  query: string;
  onToggle: () => void;
  onMove: () => void;
  onFocus: () => void;
}

function TransferRow(props: RowProps) {
  const { entry, checked, tabStop, interactive, disabled, query, onToggle, onMove, onFocus } =
    props;
  const { item, locked } = entry;
  const titleId = useId();
  const descriptionId = useId();
  const hasDescription =
    item.description !== undefined && item.description !== null && item.description !== false;
  const usable = interactive && !disabled && !locked;
  // O termo da busca em destaque, quando o rótulo é texto.
  const label: ReactNode =
    typeof item.label === "string" && query !== "" ? (
      <Highlight text={item.label} query={query} />
    ) : (
      item.label
    );
  return (
    <ListItem
      textValue={entry.text}
      // No `readonly` nada se move: o item travado é só mais uma linha, sem esmaecer.
      disabled={interactive ? item.disabled : undefined}
      data-checked={checked ? "" : undefined}
      // O duplo clique move a linha direto, como o Enter.
      onDoubleClick={
        usable
          ? (event) => {
              // Na alça de ordenar, o clique é dela.
              if ((event.target as Element).closest(HANDLE) === null) onMove();
            }
          : undefined
      }
      className={cn(usable && "select-none")}
    >
      {(interactive || item.icon) && (
        // `overflow-visible`: o anel de foco e a área de toque da caixa passam da casa.
        <ListItemMedia
          size="auto"
          frame="none"
          className="flex h-lh items-center gap-3 overflow-visible text-ui"
        >
          {interactive && (
            <Checkbox
              data-transfer-check={entry.id}
              tabIndex={tabStop ? 0 : -1}
              aria-labelledby={titleId}
              aria-describedby={hasDescription ? descriptionId : undefined}
              checked={checked}
              disabled={disabled || locked}
              onCheckedChange={onToggle}
              onFocus={onFocus}
              className={checkboxShapeClass}
            />
          )}
          {item.icon ? <IconSlot className="text-muted-foreground">{item.icon}</IconSlot> : null}
        </ListItemMedia>
      )}
      <ListItemTitle id={titleId}>
        {usable ? (
          // O `after` cobre a linha: o clique em qualquer ponto marca. Só o
          // ponteiro passa por aqui; o teclado marca pela caixa.
          <span
            className="block cursor-pointer after:absolute after:inset-0 after:content-['']"
            onClick={onToggle}
          >
            {label}
          </span>
        ) : (
          label
        )}
      </ListItemTitle>
      {hasDescription ? (
        <ListItemDescription id={descriptionId}>{item.description}</ListItemDescription>
      ) : null}
    </ListItem>
  );
}

// As teclas da lista: uma parada de Tab, as setas andam pelas linhas, Enter
// move a linha e, com a alça de ordenar, as setas de lado trocam de coluna.
function useRoving(
  move: (id: string, options: { focusDestination: boolean }) => boolean,
  toggleAll: () => void,
) {
  const listRef = useRef<HTMLDivElement>(null);
  // A alça da `List` é um botão por linha: fora do Tab, as setas a alcançam.
  useLayoutEffect(() => {
    listRef.current?.querySelectorAll<HTMLElement>(HANDLE).forEach((handle) => {
      handle.tabIndex = -1;
    });
  });
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = listRef.current;
    const target = event.target as HTMLElement;
    // A alça com a linha pega já tratou a tecla.
    if (!list || event.defaultPrevented || event.altKey) return;
    const onCheck = target.matches(CHECK);
    if (!onCheck && !target.matches(HANDLE)) return;
    const cells = cellsOf(list, onCheck ? CHECK : HANDLE);
    const at = cells.indexOf(target);
    const row = target.closest<HTMLElement>(ROW);
    const rtl = getComputedStyle(list).direction === "rtl";
    const focus = (cell: HTMLElement | null | undefined) => {
      if (!cell) return;
      event.preventDefault();
      cell.focus();
    };
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a" && onCheck) {
      event.preventDefault();
      toggleAll();
    } else if (event.ctrlKey || event.metaKey) {
      return;
    } else if (event.key === "ArrowDown") focus(cells[at + 1]);
    else if (event.key === "ArrowUp") focus(cells[at - 1]);
    else if (event.key === "Home") focus(cells[0]);
    else if (event.key === "End") focus(cells.at(-1));
    // A alça fica no começo da linha: a seta para o começo vai a ela, a outra volta à caixa.
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft") && onCheck) {
      focus(row?.querySelector<HTMLElement>(HANDLE));
    } else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight") && !onCheck) {
      focus(row?.querySelector<HTMLElement>(`${CHECK}:not([data-disabled])`));
    } else if (event.key === "Enter" && onCheck) {
      event.preventDefault();
      const id = target.getAttribute("data-transfer-check") ?? "";
      // O foco segue na lista, na vizinha; sem vizinha, vai com o item.
      const neighbor = cells[at + 1] ?? cells[at - 1];
      if (move(id, { focusDestination: neighbor === undefined })) neighbor?.focus();
    }
  };
  return { listRef, onKeyDown };
}

// Os itens à vista: todos ou, com busca, os que casam (pelo motor de dados).
function useVisible(entries: readonly TransferEntry[], query: string, searching: boolean) {
  const { locale } = useKit();
  return useMemo(() => {
    if (!searching) return entries;
    const rows = entries.map((entry) => ({
      id: entry.id,
      text: entry.text,
      description: typeof entry.item.description === "string" ? entry.item.description : "",
    }));
    const found = new Set(
      searchItems(rows, query, { locale, search: { keys: ["text", "description"] } }).map(
        (row) => row.id,
      ),
    );
    return entries.filter((entry) => found.has(entry.id));
  }, [entries, query, searching, locale]);
}

export function TransferPane(props: TransferPaneProps) {
  const { side, title, entries, checked, onCheck, onMoveOne, onReorder, classNames } = props;
  const { searchable, disabled, readonly, loading, emptyText } = props;
  const { messages, icons } = useKit();
  const titleId = useId();
  const [query, setQuery] = useState("");
  const searching = searchable && query.trim() !== "";
  const visible = useVisible(entries, query, searching);
  const interactive = !readonly;
  const selectable = visible.filter((entry) => !entry.locked);
  const checkedVisible = selectable.filter((entry) => checked.has(entry.id)).length;
  const checkedTotal = entries.filter((entry) => checked.has(entry.id)).length;
  const all = selectable.length > 0 && checkedVisible === selectable.length;
  const toggleAll = () =>
    onCheck(
      selectable.map((entry) => entry.id),
      !all,
    );
  const { listRef, onKeyDown } = useRoving(onMoveOne, toggleAll);
  // A parada de Tab: a linha em que o foco esteve ou, sem ela, a primeira.
  const [activeId, setActiveId] = useState<string>();
  const tabStopId = selectable.some((entry) => entry.id === activeId)
    ? activeId
    : selectable[0]?.id;
  const region = useScrollRegion<HTMLDivElement>({
    axis: "block",
    content: visible.length,
    // As caixas das linhas já levam o foco para dentro da rolagem.
    focusable: "auto",
    labelledBy: titleId,
  });
  const { className: regionClass, ...regionProps } = region.regionProps;
  const allLocked = disabled || loading || selectable.length === 0;
  const titleNode = (
    <span
      id={titleId}
      data-slot="transfer-list-title"
      className={cn("min-w-0 flex-1 text-ui font-medium text-foreground", classNames?.title)}
    >
      {title}
    </span>
  );
  // Com busca, a posição na tela não é a posição real: a ordem espera.
  const reorder = onReorder !== undefined && interactive && !disabled && !searching;
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      data-slot="transfer-list-pane"
      data-side={side}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-md border border-border",
        classNames?.pane,
      )}
    >
      <div
        data-slot="transfer-list-header"
        className={cn(
          // `px-4`: a caixa de marcar todos fica na coluna das caixas das linhas.
          "flex min-h-11 items-center gap-3 border-b border-border px-4 py-2",
          classNames?.header,
        )}
      >
        {interactive ? (
          // O título dentro do rótulo: tocar nele marca todos, e o alvo é a faixa inteira.
          <label
            className={cn(
              "flex min-w-0 flex-1 items-center gap-3",
              allLocked ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            <Checkbox
              aria-label={messages.transferSelectAll(title)}
              checked={all}
              indeterminate={checkedVisible > 0 && !all}
              disabled={allLocked}
              onCheckedChange={toggleAll}
              className={checkboxShapeClass}
            />
            {titleNode}
          </label>
        ) : (
          titleNode
        )}
        {!loading && (
          <span
            data-slot="transfer-list-count"
            className={cn(
              "shrink-0 text-meta text-muted-foreground tabular-nums",
              classNames?.count,
            )}
          >
            {messages.transferCount(checkedTotal, entries.length)}
          </span>
        )}
      </div>
      {searchable && (
        <div
          data-slot="transfer-list-search"
          className={cn("flex flex-col gap-1 border-b border-border p-2", classNames?.search)}
        >
          <TextField
            label={messages.transferSearch(title)}
            labelPlacement="hidden"
            placeholder={messages.search}
            prependIcon={icons.search}
            clearable
            disabled={disabled}
            value={query}
            onChange={(next) => setQuery(next ?? "")}
          />
          {searching && checkedTotal > checkedVisible && (
            // O que foi marcado e saiu da busca segue marcado: quem move precisa saber.
            <span className="px-1 text-meta text-muted-foreground">
              {messages.transferHiddenChecked(checkedTotal - checkedVisible)}
            </span>
          )}
        </div>
      )}
      <ScrollAreaPrimitive.Root className="group/scroll-area relative min-h-0 min-w-0">
        <ScrollAreaPrimitive.Viewport
          {...regionProps}
          // A viewport do Base UI vira parada de Tab sozinha quando rola; aqui as
          // caixas das linhas já levam o foco para dentro da rolagem.
          tabIndex={regionProps.tabIndex ?? -1}
          data-slot="transfer-list-list"
          className={cn(
            // Empilhadas, a lista curta encolhe; lado a lado, as duas têm a mesma altura.
            "max-h-(--transfer-list-height) w-full overflow-x-hidden! rounded-[inherit] outline-none focus-visible:focus-outline-flush @kit-sm:h-(--transfer-list-height)",
            regionClass,
            classNames?.list,
          )}
        >
          {/* As teclas chegam das caixas e das alças das linhas. */}
          <div ref={listRef} onKeyDown={onKeyDown} className="p-1">
            <List
              label={title}
              items={visible}
              getItemId={(entry) => entry.id}
              loading={loading && entries.length === 0}
              empty={{ title: searching ? messages.nothingFound : emptyText, layout: "inline" }}
              // O vazio e o esqueleto ficam no recuo das linhas.
              slotProps={{
                queryState: {
                  skeleton: { preset: "list", rows: 4, className: "px-3 py-2" },
                  classNames: { state: "px-3 py-2" },
                },
              }}
              reorderable={reorder}
              onReorder={({ items }) => onReorder?.(items.map((entry) => entry.id))}
              classNames={{
                item: cn(
                  interactive &&
                    "transition-colors duration-(--duration-fast) ease-enter hover:bg-muted/60 has-[[data-transfer-check]:focus-visible]:bg-muted/60 data-checked:bg-muted",
                  classNames?.item,
                ),
              }}
              renderItem={(entry) => (
                <TransferRow
                  entry={entry}
                  checked={checked.has(entry.id)}
                  tabStop={entry.id === tabStopId}
                  interactive={interactive}
                  disabled={disabled}
                  query={searching ? query : ""}
                  onToggle={() => onCheck([entry.id], !checked.has(entry.id))}
                  onMove={() => onMoveOne(entry.id, { focusDestination: false })}
                  onFocus={() => setActiveId(entry.id)}
                />
              )}
            />
          </div>
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar
          orientation="vertical"
          className="opacity-0 transition-opacity duration-(--duration-fast) group-has-focus-visible/scroll-area:opacity-100 data-hovering:opacity-100 data-scrolling:opacity-100"
        />
      </ScrollAreaPrimitive.Root>
    </div>
  );
}
