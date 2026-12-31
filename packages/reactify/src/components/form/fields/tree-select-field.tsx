import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";

import type {
  FieldConfig,
  FieldRendererProps,
  TreeSelectFieldPart,
  TreeSelectFieldSlotProps,
} from "../field-types";
import { warnUnknownValue } from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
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
import { SelectSummary, visibleLabels } from "./select-field";
import { ancestorIds, collapsedSelection, leavesOnly, storedIds } from "./tree-select-field-model";
import type { ClassNames, SlotProps } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import type { TreeNode } from "../../data/tree-view/tree-model";
import { TreeView, type TreeViewItem } from "../../data/tree-view/tree-view";
import { useTreeNodes } from "../../data/tree-view/tree-view-hooks";

export type TreeSelectFieldConfig = Extract<FieldConfig, { type: "tree-select" }>;

// A árvore do campo não busca filhos sob demanda: nada chega depois.
const NO_LOADED: ReadonlyMap<string, readonly TreeViewItem[]> = new Map();

const POPUP_SLOT = "tree-select-field-popup";

/** A linha que é a parada de Tab da árvore do painel (a escolhida, senão a primeira). */
function tabStopRow(popup: HTMLElement | null): HTMLElement | null {
  return popup?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]') ?? null;
}

/**
 * O texto do gatilho: os primeiros rótulos (`maxLabels`) e "+N", ou o
 * placeholder; no `multiple` com mais de um, a contagem que toma o lugar
 * quando não cabe. É o resumo do `SelectField`, sobre os nós da árvore.
 */
function useTreeSummary(
  chosen: readonly TreeNode<TreeViewItem>[],
  where: string,
  placeholder: string | undefined,
  multiple: boolean,
  maxLabels: number | undefined,
) {
  const visible = visibleLabels(maxLabels, where);
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const labels = chosen.map((node) => node.text);
  const rest = labels.length - visible;
  const shown = labels.slice(0, visible).join(", ");
  const summary: string =
    labels.length === 0
      ? (placeholder ?? messages.selectPlaceholder)
      : rest > 0
        ? messages.selectedMore(shown, formatCount(rest))
        : shown;
  const fallback =
    multiple && labels.length > 1 ? messages.selectedCount(labels.length) : undefined;
  return { summary, fallback, empty: labels.length === 0 };
}

interface TreePanelProps {
  config: TreeSelectFieldConfig;
  id: string;
  /** Os ids do valor, nos dois modos. */
  stored: readonly string[];
  index: ReadonlyMap<string, TreeNode<TreeViewItem>>;
  query: string;
  onQueryChange: (query: string) => void;
  onChange: (value: unknown) => void;
  /** Fecha o painel (a escolha do modo único). */
  onClose: () => void;
  searchRef: Ref<HTMLInputElement>;
  onSearchKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  classNames: ClassNames<TreeSelectFieldPart> | undefined;
  slotProps: SlotProps<TreeSelectFieldSlotProps> | undefined;
}

// O conteúdo do painel: a busca (com `searchable`) e a árvore, que rola.
function TreePanel({
  config,
  id,
  stored,
  index,
  query,
  onQueryChange,
  onChange,
  onClose,
  searchRef,
  onSearchKeyDown,
  classNames,
  slotProps,
}: TreePanelProps) {
  const { messages } = useKit();
  const multiple = config.multiple ?? false;
  const leafOnly = config.leafOnly ?? false;
  // Só o que vale ao abrir: os ancestrais do escolhido, para ele aparecer.
  const [initialExpanded] = useState(() => config.defaultExpanded ?? ancestorIds(index, stored));
  const isGroup = (nodeId: string) => leafOnly && index.get(nodeId)?.expandable === true;
  const tree = slotProps?.tree;
  const common = {
    items: config.items,
    "aria-labelledby": labelId(id),
    query,
    defaultExpanded: initialExpanded,
    loading: config.loading,
    empty: config.emptyText ?? messages.nothingFound,
    density: tree?.density,
    guides: tree?.guides,
    className: tree?.className,
    classNames: tree?.classNames,
  };
  return (
    <>
      {config.searchable && (
        <div
          data-slot="tree-select-field-search"
          className={cn(
            "flex shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground",
            classNames?.search,
          )}
        >
          <KitIcon name="search" className="size-4 shrink-0" />
          <input
            ref={searchRef}
            type="search"
            // O nome diz o que a busca filtra; o Enter não envia formulário nenhum.
            aria-label={messages.search}
            placeholder={messages.searchPlaceholder}
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={onSearchKeyDown}
            // 16px abaixo de `md`: menos que isso, o Safari do iOS dá zoom ao focar.
            className="h-11 min-w-0 flex-1 border-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:h-9 md:text-body [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
        {multiple ? (
          <TreeView
            {...common}
            selection="checkbox"
            value={stored}
            onValueChange={(next) => onChange(leafOnly ? leavesOnly(index, next) : next)}
          />
        ) : (
          <TreeView
            {...common}
            selection="single"
            // Com `leafOnly`, a linha do pai só abre e fecha.
            expandOn={leafOnly ? "row" : undefined}
            value={stored[0] ?? null}
            onValueChange={(next) => {
              if (next === null || isGroup(next)) return;
              onChange(next);
              onClose();
            }}
            // Clicar no que já está escolhido não troca o valor: só fecha.
            onItemClick={(item) => {
              if (item.id === stored[0] && !isGroup(item.id)) onClose();
            }}
          />
        )}
      </div>
    </>
  );
}

/**
 * Escolha numa hierarquia: o gatilho, na moldura dos campos, abre um painel
 * com a `TreeView` do kit (o teclado, a busca e as caixas são os dela). Sem
 * `multiple`, o valor é o `id` do nó e escolher fecha o painel; com
 * `multiple`, cada nó tem uma caixa, o pai marca os filhos e fica em traço
 * com parte deles, e o valor é a lista dos ids (folhas marcadas e pais com
 * todas as folhas marcadas; só as folhas com `leafOnly`).
 *
 * O gatilho resume a escolha como o `SelectField`: os primeiros rótulos
 * (`maxLabels`) e "+N", com a contagem no lugar quando não cabem. O pai com
 * tudo marcado aparece sozinho, no lugar dos filhos. O id que não está na
 * árvore avisa em desenvolvimento e não aparece (com `loading`, espera os
 * itens chegarem).
 *
 * O gatilho é um `combobox` que abre um diálogo com o nome do campo; dentro
 * dele, a árvore (`role="tree"`) recebe o foco no nó escolhido. ↓ no gatilho
 * abre; Esc fecha e devolve o foco. Com `searchable`, o foco vai à busca: ↓
 * desce à árvore e ↑ no primeiro nó volta a ela.
 *
 * Partes: as da chave `Field` (`control` é o gatilho) e as próprias
 * (`treeSelectFieldParts`, chave `TreeSelectField`): `popup` e `search`. As
 * partes da árvore saem pelo `slotProps.tree`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function TreeSelectFieldRenderer({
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
}: FieldRendererProps<TreeSelectFieldConfig>) {
  const { icons } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  // As classes, o `slotProps` e o `maxLabels` da chave `TreeSelectField`, sob os da config.
  const {
    classNames: own,
    slotProps,
    maxLabels,
  } = useKitDefaults("TreeSelectField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
    maxLabels: config.maxLabels,
  });
  const clearable = useFieldClearable(config.clearable);
  const multiple = config.multiple ?? false;
  const { roots, index } = useTreeNodes<TreeViewItem>({ items: config.items }, NO_LOADED, false);
  const stored = storedIds(value, multiple);
  const storedKey = JSON.stringify(stored);
  // Estável enquanto os ids não mudam (o valor vem como lista nova a cada render).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const valueSet = useMemo(() => new Set(stored), [storedKey]);
  const chosen = useMemo(
    () => (multiple ? collapsedSelection(roots, valueSet) : known(index, valueSet)),
    [multiple, roots, index, valueSet],
  );
  const unknownKey = JSON.stringify(stored.filter((item) => !index.has(item)));
  useEffect(() => {
    if (config.loading) return;
    for (const item of JSON.parse(unknownKey) as string[]) {
      warnUnknownValue("TreeSelectField", config.name, item);
    }
  }, [unknownKey, config.loading, config.name]);

  const where = `TreeSelectField "${config.name}"`;
  const { summary, fallback, empty } = useTreeSummary(
    chosen,
    where,
    config.placeholder,
    multiple,
    maxLabels,
  );

  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const [query, setQuery] = useState("");
  const anchor = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const changeOpen = (next: boolean) => {
    // Só leitura ou desabilitado: o painel não abre.
    if (next && (readonly || disabled)) return;
    setOpen(next);
    if (!next) {
      setQuery("");
      onBlur();
    }
  };

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={slotProps}
      rootProps={rootProps}
    >
      <Popover open={open} onOpenChange={changeOpen}>
        <FieldBox
          {...fieldBoxStyle(config)}
          ref={anchor}
          readonly={readonly}
          disabled={disabled}
          open={open}
          className={classNames?.box}
          onClear={
            // No `multiple`, o vazio é a lista vazia, como desmarcar uma a uma.
            clearable && !readonly && stored.length > 0
              ? () => onChange(multiple ? [] : undefined)
              : undefined
          }
        >
          <PopoverTrigger
            {...fieldControlAttrs(config.loading)}
            id={id}
            ref={inputRef as Ref<HTMLButtonElement>}
            type="button"
            // Um combobox que abre um diálogo: o nome vem do rótulo e o valor, do texto.
            role="combobox"
            disabled={disabled}
            aria-readonly={readonly || undefined}
            aria-required={required || undefined}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, { hint: config.hint, error })}
            data-placeholder={empty || undefined}
            onBlur={() => {
              if (!open) onBlur();
            }}
            onKeyDown={(event) => {
              // As setas abrem, como no select; o Enter e o espaço são do botão.
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              changeOpen(true);
            }}
            className={cn(
              fieldControlClass,
              "flex cursor-default items-center gap-1.5 py-0 pr-2 pl-2.5 text-start data-placeholder:text-muted-foreground",
              disabled && "cursor-not-allowed",
              classNames?.control,
            )}
          >
            <SelectSummary text={summary} fallback={fallback} />
            <span className="pointer-events-none inline-flex shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4!">
              {icons.dropdown}
            </span>
          </PopoverTrigger>
        </FieldBox>
        <PopoverContent
          ref={popupRef}
          anchor={anchor}
          align="start"
          data-slot={POPUP_SLOT}
          // O painel é um diálogo: o nome dele é o rótulo do campo.
          aria-labelledby={labelId(id)}
          // Com busca, o foco começa nela; sem, no nó escolhido (ou no primeiro).
          initialFocus={() =>
            (config.searchable ? searchRef.current : tabStopRow(popupRef.current)) ?? true
          }
          onKeyDown={(event) => {
            // ↑ no primeiro nó volta à busca.
            if (!config.searchable || event.key !== "ArrowUp") return;
            const first = popupRef.current?.querySelector('[role="treeitem"]');
            if (first !== event.target) return;
            event.preventDefault();
            searchRef.current?.focus();
          }}
          className={cn(
            // A largura do gatilho (com um mínimo, para o campo estreito), a
            // altura que sobra na tela e, a partir de `md`, um teto.
            "w-(--anchor-width) max-w-(--available-width) min-w-56 gap-0 p-0",
            "max-h-[calc(var(--available-height)---spacing(2))] md:max-h-[min(--spacing(96),calc(var(--available-height)---spacing(2)))]",
            own?.popup,
          )}
        >
          <TreePanel
            config={config}
            id={id}
            stored={stored}
            index={index}
            query={query}
            onQueryChange={setQuery}
            onChange={onChange}
            onClose={() => changeOpen(false)}
            searchRef={searchRef}
            onSearchKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "Enter") return;
              event.preventDefault();
              tabStopRow(popupRef.current)?.focus();
            }}
            classNames={own}
            slotProps={slotProps}
          />
        </PopoverContent>
      </Popover>
      {/* O envio nativo do `<form>`: um input por id do valor. */}
      {stored.map((item) => (
        <input key={item} type="hidden" name={config.name} value={item} disabled={disabled} />
      ))}
    </FieldFrame>
  );
}

/** Os nós do valor que a árvore conhece, na ordem do valor. */
function known(
  index: ReadonlyMap<string, TreeNode<TreeViewItem>>,
  value: ReadonlySet<string>,
): TreeNode<TreeViewItem>[] {
  return [...value].flatMap((item) => index.get(item) ?? []);
}

type TreeSelectBaseProps<V> = Omit<ConventionalProps<TreeSelectFieldConfig, V>, "multiple">;

/**
 * Props do `TreeSelectField`: a config do tipo `tree-select` mais o contrato
 * de valor. Sem `multiple`, o `id` do nó ou `null`; com `multiple: true`, a
 * lista dos ids (`[]` sem escolha).
 */
export type TreeSelectFieldProps =
  | (TreeSelectBaseProps<string | null> & { multiple?: false })
  | (TreeSelectBaseProps<string[]> & { multiple: true });

// Vazio estável do modo `multiple`: o mesmo array a cada render.
const noItems: string[] = [];

/**
 * Escolha numa hierarquia fora do `FormBuilder`: departamentos, categorias,
 * pastas, permissões. O gatilho abre a `TreeView` do kit num painel; o valor é
 * o `id` do nó (`undefined` ao limpar) ou, com `multiple`, a lista dos ids.
 * Controlado com `value`, não controlado com `defaultValue`.
 *
 * Para uma lista sem níveis, use o `SelectField`; para a árvore à vista, sem
 * campo, a `TreeView`.
 *
 * @example
 * <TreeSelectField
 *   label="Departamento"
 *   items={[
 *     { id: "vendas", label: "Vendas", children: [{ id: "varejo", label: "Varejo" }] },
 *     { id: "financeiro", label: "Financeiro" },
 *   ]}
 * />
 */
export function TreeSelectField(props: TreeSelectFieldProps): ReactElement {
  type Value = string | string[] | null;
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e o `multiple` decide o vazio. A segurança de tipos vem da união
  // pública (`TreeSelectFieldProps`), não deste cast interno.
  return (
    <TreeSelectFieldRenderer
      {...useConventionalField<TreeSelectFieldConfig, Value>(
        "tree-select",
        props as unknown as ConventionalProps<TreeSelectFieldConfig, Value>,
        props.multiple ? noItems : null,
      )}
    />
  );
}
