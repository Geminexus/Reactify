import { useId, type KeyboardEvent, type ReactNode } from "react";

import { renderSlot, type ClassNames, type Slot } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Collapsible, CollapsibleContent } from "../../../primitives/collapsible";
import { Highlight } from "../../content/highlight/highlight";
import type { CheckState, TreeNode } from "./tree-model";
import type { TreeViewItemState, TreeViewPart, TreeViewSelection } from "./tree-view";

type RowState = TreeViewItemState & { check: CheckState };

/** O que cada linha recebe da árvore: o modo, as leituras do item e as ações. */
export interface TreeRowContext<T> {
  baseId: string;
  selection: TreeViewSelection;
  expandOn: "row" | "toggle";
  /** O id do nó que é a parada de Tab agora. */
  tabStop: string | undefined;
  classNames: ClassNames<TreeViewPart> | undefined;
  toggleSlot: Slot<{ expanded: boolean; loading: boolean }> | undefined;
  stateOf: (node: TreeNode<T>) => RowState;
  loadFailed: (node: TreeNode<T>) => boolean;
  iconOf: (node: TreeNode<T>, state: TreeViewItemState) => ReactNode;
  metaOf: (node: TreeNode<T>, state: TreeViewItemState) => ReactNode;
  contentOf: ((node: TreeNode<T>, state: TreeViewItemState) => ReactNode) | undefined;
  onActivate: (node: TreeNode<T>) => void;
  onToggle: (node: TreeNode<T>) => void;
  onSelect: (node: TreeNode<T>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>, node: TreeNode<T>) => void;
  onFocus: (node: TreeNode<T>) => void;
}

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;

interface TreeRowContentProps<T> {
  node: TreeNode<T>;
  state: RowState;
  context: TreeRowContext<T>;
  /** O id do que nomeia a linha (`aria-labelledby`). */
  nameId: string;
  failed: boolean;
}

// O conteúdo da linha: a seta, a caixa do `checkbox` e o que a nomeia (ícone,
// nome, motivo e fim da linha).
function TreeRowContent<T>({ node, state, context, nameId, failed }: TreeRowContentProps<T>) {
  const { messages } = useKit();
  const { classNames, selection } = context;
  const icon = context.iconOf(node, state);
  const meta = context.metaOf(node, state);
  // O motivo do desabilitado ou, na falha, o que houve e como tentar de novo.
  const reason = failed
    ? `${messages.treeLoadFailed} ${messages.retry}.`
    : node.disabled
      ? node.reason
      : undefined;

  const label = context.contentOf ? (
    context.contentOf(node, state)
  ) : typeof node.label === "string" ? (
    state.query.trim() === "" ? (
      node.label
    ) : (
      <Highlight text={node.label} query={state.query} />
    )
  ) : (
    node.label
  );

  const toggle = (
    <span
      aria-hidden
      data-slot="tree-view-toggle"
      // Com `expandOn="toggle"`, só a seta abre: o clique não chega à linha.
      onClick={
        node.expandable && context.expandOn === "toggle"
          ? (event) => {
              event.preventDefault();
              event.stopPropagation();
              context.onToggle(node);
            }
          : undefined
      }
      className={cn(
        // A casa da seta tem a altura da linha: alvo de toque inteiro no
        // celular. A folha guarda o lugar, para os nomes alinharem.
        "flex w-(--tree-toggle) shrink-0 items-center justify-center self-stretch text-muted-foreground",
        node.expandable && context.expandOn === "toggle" && "cursor-pointer",
        classNames?.toggle,
      )}
    >
      {node.expandable &&
        renderSlot(context.toggleSlot, { expanded: state.expanded, loading: state.loading }, () =>
          state.loading ? (
            <KitIcon name="loading" className="size-4 motion-spin" />
          ) : (
            <KitIcon
              name="next"
              className={cn(
                "size-4 transition-transform duration-(--duration-fast) ease-enter motion-reduce:transition-none rtl:rotate-180",
                state.expanded && "rotate-90 rtl:rotate-90",
              )}
            />
          ),
        )}
    </span>
  );

  return (
    <>
      {toggle}
      {selection === "checkbox" && (
        // A caixa é só o desenho: o estado vai no `aria-checked` da linha.
        <span
          aria-hidden
          data-slot="tree-view-checkbox"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-xs border border-input text-primary-foreground transition-colors duration-(--duration-fast) ease-enter",
            state.check !== false && "border-primary bg-primary",
            classNames?.checkbox,
          )}
        >
          {state.check === true && <KitIcon name="check" className="size-3.5" />}
          {state.check === "mixed" && <span className="h-0.5 w-2 rounded-full bg-current" />}
        </span>
      )}
      {/* O que nomeia a linha: ícone, nome, motivo e fim da linha. Os filhos
          (ligados por `aria-owns`) ficam fora do nome do pai. */}
      <span id={nameId} className="flex min-w-0 flex-1 items-center gap-2">
        {has(icon) && (
          <IconSlot
            slot="tree-view-icon"
            className={cn(
              "shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
              classNames?.icon,
            )}
          >
            {icon}
          </IconSlot>
        )}
        <span className="flex min-w-0 flex-1 flex-col py-1.5">
          <span
            data-slot="tree-view-label"
            // Nome longo quebra em linhas (palavra comprida, em qualquer ponto): nada
            // fica cortado, e a linha cresce com ele.
            className={cn("min-w-0 [overflow-wrap:anywhere]", classNames?.label)}
          >
            {label}
          </span>
          {reason && (
            <span
              data-slot="tree-view-reason"
              className={cn(
                "text-meta font-normal",
                failed ? "text-state-danger-foreground" : "text-muted-foreground",
                classNames?.reason,
              )}
            >
              {reason}
            </span>
          )}
        </span>
        {has(meta) && (
          <span
            data-slot="tree-view-meta"
            className={cn(
              "flex shrink-0 items-center gap-1 text-meta text-muted-foreground tabular-nums",
              classNames?.meta,
            )}
          >
            {meta}
          </span>
        )}
      </span>
    </>
  );
}

/**
 * Um nó: a linha (o item da árvore) e, aberto, a lista dos filhos. A linha
 * é um `div` ou, com `href`, o link do app; os filhos ficam num `ul` ao
 * lado dela, ligado por `aria-owns` (o padrão da árvore de navegação). Os
 * filhos do nó fechado não são desenhados: o painel anima a altura ao abrir e
 * ao fechar e desmonta a lista depois da saída. Interno.
 */
export function TreeRow<T>({
  node,
  position,
  setSize,
  openSet,
  guides,
  context,
}: {
  node: TreeNode<T>;
  /** A posição entre os irmãos, de 0. */
  position: number;
  setSize: number;
  openSet: ReadonlySet<string>;
  guides: boolean;
  context: TreeRowContext<T>;
}) {
  const { linkRenderer: renderLink } = useKit();
  const groupId = useId();
  const nameId = useId();
  const { classNames, selection } = context;
  const state = context.stateOf(node);
  const failed = context.loadFailed(node);
  const open = state.expanded && node.children.length > 0;
  const isLink = node.href !== undefined && !node.disabled;
  const content = (
    <TreeRowContent node={node} state={state} context={context} nameId={nameId} failed={failed} />
  );

  const checked: boolean | "mixed" | undefined =
    selection === "checkbox" ? (state.check === "mixed" ? "mixed" : state.check) : undefined;
  const rowProps = {
    role: "treeitem",
    id: `${context.baseId}-${node.id}`,
    tabIndex: context.tabStop === node.id ? 0 : -1,
    "aria-level": node.level,
    "aria-setsize": setSize,
    "aria-posinset": position + 1,
    "aria-expanded": node.expandable ? state.expanded : undefined,
    "aria-owns": open ? groupId : undefined,
    "aria-selected":
      selection === "single" || selection === "multiple" ? state.selected : undefined,
    "aria-checked": checked,
    "aria-current": state.active ? ("page" as const) : undefined,
    "aria-disabled": node.disabled || undefined,
    "aria-busy": state.loading || undefined,
    "aria-labelledby": nameId,
    "data-slot": "tree-view-row",
    "data-tree-id": node.id,
    "data-level": node.level,
    "data-expanded": state.expanded || undefined,
    "data-leaf": state.leaf || undefined,
    "data-selected": (selection !== "checkbox" && state.selected) || undefined,
    "data-checked": checked === false ? undefined : checked,
    "data-active": state.active || undefined,
    "data-disabled": node.disabled || undefined,
    "data-loading": state.loading || undefined,
    "data-load-error": failed || undefined,
    onClick: () => context.onActivate(node),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => context.onKeyDown(event, node),
    onFocus: () => context.onFocus(node),
    // O recuo é do nível: a linha vai de ponta a ponta e o realce também.
    style: { paddingInlineStart: `calc(${node.level - 1} * var(--tree-indent) + 0.25rem)` },
    className: cn(
      // Peso normal: a hierarquia é do recuo; o escolhido e a página aberta ganham o médio.
      "flex min-h-(--density-item-height) w-full min-w-0 cursor-default items-center gap-2 rounded-md pe-2 text-start font-normal text-foreground no-underline outline-none select-none",
      "transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline-inset",
      "data-selected:bg-primary/10 data-selected:font-medium dark:data-selected:bg-primary/20",
      "data-active:bg-primary/10 data-active:font-medium dark:data-active:bg-primary/20",
      // O motivo precisa ser legível: só o nome e o ícone apagam.
      "data-disabled:text-muted-foreground data-disabled:hover:bg-transparent",
      (isLink || context.expandOn === "row" || selection !== "none") &&
        !node.disabled &&
        "cursor-pointer",
      classNames?.row,
    ),
  };

  const itemClass = cn("min-w-0", classNames?.item);
  const row = isLink ? (
    renderLink(node.href as string, content, rowProps as unknown as LinkRenderProps)
  ) : (
    <div {...rowProps}>{content}</div>
  );
  // A folha não tem o que abrir: fica sem o painel, e a árvore grande segue leve.
  if (!node.expandable) {
    return (
      <li role="none" data-slot="tree-view-item" className={itemClass}>
        {row}
      </li>
    );
  }
  return (
    <Collapsible
      open={open}
      render={<li role="none" />}
      data-slot="tree-view-item"
      className={itemClass}
    >
      {row}
      {/* O painel anima a altura (abre na base, fecha na rápida) e só desmonta
          os filhos depois da saída: o nó fechado segue sem filhos no DOM. */}
      <CollapsibleContent
        id={groupId}
        render={<ul role="group" />}
        data-slot="tree-view-group"
        className={cn(
          "relative m-0 flex list-none flex-col p-0",
          // A linha-guia desce do centro da seta do pai até o último filho.
          guides &&
            "before:pointer-events-none before:absolute before:inset-y-0 before:start-(--tree-guide) before:w-px before:bg-border",
          classNames?.group,
        )}
        style={
          guides
            ? ({
                "--tree-guide": `calc(${node.level - 1} * var(--tree-indent) + 0.25rem + var(--tree-toggle) / 2)`,
              } as Record<string, string>)
            : undefined
        }
      >
        {node.children.map((child, childPosition) => (
          <TreeRow
            key={child.id}
            node={child}
            position={childPosition}
            setSize={node.children.length}
            openSet={openSet}
            guides={guides}
            context={context}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
