import { useState, type ReactNode, type RefObject } from "react";

import type { CascadeFieldPart, CascadeOption, FieldOptionValue } from "../field-types";
import { optionKey, optionNameProps, optionSupport, optionText } from "../field-options";
import { Button } from "../../actions/button/button";
import { ListItem } from "../../data/list/list-item";
import { Spinner } from "../../feedback/spinner/spinner";
import type { ClassNames } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { canExpand, type CascadeLoader } from "./cascade-field-data";
import { sameActive, useCascadeKeyboard, useCascadeTree } from "./use-cascade-tree";

// O painel do campo de cascata: uma árvore (`role="tree"`) desenhada em
// colunas, uma por nível aberto. O estado e o teclado moram em
// `use-cascade-tree.ts`. Interno.

const columnId = (id: string, level: number) => `${id}-cascade-${level}`;

function CascadeItem({
  option,
  level,
  position,
  setSize,
  current,
  selected,
  selectedLeaf,
  expandable,
  expanded,
  status,
  focusRef,
  className,
  onActivate,
}: {
  option: CascadeOption;
  level: number;
  position: number;
  setSize: number;
  /** A opção em foco: a única parada de Tab da árvore. */
  current: boolean;
  /** Está no caminho escolhido. */
  selected: boolean;
  /** É a ponta do caminho escolhido: ganha o ✓. */
  selectedLeaf: boolean;
  expandable: boolean;
  expanded: boolean;
  status: "loading" | "error" | undefined;
  focusRef: RefObject<HTMLDivElement | null> | undefined;
  className: string | undefined;
  onActivate: () => void;
}) {
  const { messages } = useKit();
  const disabled = !!option.disabled;
  const failed = status === "error";
  return (
    <div
      ref={focusRef}
      role="treeitem"
      aria-level={level + 1}
      aria-posinset={position + 1}
      aria-setsize={setSize}
      aria-selected={selected}
      aria-expanded={expandable ? expanded : undefined}
      aria-disabled={disabled || undefined}
      aria-busy={status === "loading" || undefined}
      {...optionNameProps(option, undefined)}
      data-slot="cascade-field-option"
      data-level={level}
      data-key={optionKey(option.value)}
      data-selected={selected || undefined}
      data-expanded={expanded || undefined}
      data-disabled={disabled || undefined}
      data-loading={status === "loading" || undefined}
      // Uma parada de Tab para a árvore; as setas andam dentro.
      tabIndex={current ? 0 : -1}
      onClick={onActivate}
      className={cn(
        "flex min-h-(--density-option-height) shrink-0 cursor-default items-center gap-2 rounded-sm ps-2 pe-1.5 text-ui outline-hidden select-none",
        // O foco entra pela árvore ao abrir (também depois de um clique): a
        // opção em foco fica marcada; a aberta, mais apagada, diz de onde a
        // coluna ao lado saiu.
        "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
        "data-expanded:not-focus:bg-accent/60",
        // O caminho escolhido: peso (a cor nunca é a única pista).
        "data-selected:font-semibold",
        disabled && "cursor-not-allowed",
        className,
      )}
    >
      <ListItem
        className="min-w-0 flex-1"
        icon={option.icon}
        title={option.label}
        description={
          failed ? (
            <span className="text-destructive">{`${messages.treeLoadFailed} ${messages.retry}.`}</span>
          ) : (
            optionSupport(option)
          )
        }
        disabled={disabled}
      />
      {status === "loading" ? (
        <Spinner size="sm" label={null} className="text-muted-foreground" />
      ) : expandable ? (
        // A seta aponta para o lado onde a coluna dos filhos abre; no caminho
        // escolhido, ganha a cor da marca (com o peso do rótulo).
        <KitIcon
          name="submenu"
          className={cn(
            "size-4 rtl:-scale-x-100",
            selected ? "text-primary" : "text-muted-foreground",
          )}
        />
      ) : selectedLeaf ? (
        <KitIcon name="check" className="size-4 text-primary" />
      ) : null}
    </div>
  );
}

/**
 * A caixa de uma coluna: o `group` da opção de onde ela saiu (a da raiz é só
 * desenho). A coluna que aparece depois de a pessoa agir entra com o fade de
 * troca no lugar; decidido ao montar, para a troca de conteúdo não repetir.
 */
function CascadeColumnBox({
  id,
  label,
  level,
  enters,
  className,
  children,
}: {
  id: string;
  /** O texto da opção de onde a coluna saiu; sem ele, é a coluna da raiz. */
  label: string | undefined;
  level: number;
  enters: boolean;
  className: string;
  children: ReactNode;
}) {
  const [animated] = useState(enters);
  return (
    <div
      id={id}
      role={label === undefined ? "presentation" : "group"}
      aria-label={label}
      data-slot="cascade-field-column"
      data-level={level}
      className={cn(
        "flex max-h-72 shrink-0 flex-col overflow-y-auto p-1 [&+&]:border-s [&+&]:border-border",
        animated && "motion-fade-in",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface CascadeTreeProps {
  /** O `id` do campo: as colunas tiram o delas daqui. */
  id: string;
  /** O campo, nos avisos de rótulo sem texto. */
  where: string;
  roots: readonly CascadeOption[];
  /** As opções do caminho guardado, da raiz em diante. */
  chosen: readonly CascadeOption[];
  loader: CascadeLoader;
  changeOnSelect: boolean;
  /** No celular: uma coluna por vez, com a faixa de voltar. */
  single: boolean;
  /** O `id` do rótulo do campo: o nome da árvore. */
  labelledBy: string;
  /** A opção que recebe o foco ao abrir. */
  focusRef: RefObject<HTMLDivElement | null>;
  classNames: ClassNames<CascadeFieldPart> | undefined;
  /** Grava o caminho; `close` diz se o painel fecha junto. */
  onPick: (values: FieldOptionValue[], close: boolean) => void;
}

/**
 * A árvore do painel em colunas (colunas de Miller): a da raiz e uma por
 * nível aberto. A hierarquia vai ao leitor de tela pelo `aria-level` de cada
 * opção e pelo nome de cada coluna (o `group` leva o rótulo da opção de onde
 * saiu); sem `aria-owns`, que somaria os filhos ao nome da opção. Na tela
 * larga, a opção em foco abre a coluna dos filhos que já tem à mão; no
 * celular, uma coluna por vez, com a faixa de voltar. O teclado está em
 * `useCascadeKeyboard`.
 */
export function CascadeTree({
  id,
  where,
  roots,
  chosen,
  loader,
  changeOnSelect,
  single,
  labelledBy,
  focusRef,
  classNames,
  onPick,
}: CascadeTreeProps) {
  const { messages } = useKit();
  const chosenKeys = chosen.map((option) => optionKey(option.value));
  const model = useCascadeTree({ roots, chosenKeys, loader, changeOnSelect, single, onPick });
  const onKeyDown = useCascadeKeyboard(model, where);
  const { columns, column, active } = model;

  if (roots.length === 0) {
    return <p className="m-0 px-3 py-2 text-ui text-muted-foreground">{messages.emptyTitle}</p>;
  }

  return (
    <>
      {single && column.parent && (
        <div
          data-slot="cascade-field-back"
          className={cn(
            "flex shrink-0 items-center gap-1 border-b border-border p-1",
            classNames?.back,
          )}
        >
          <Button
            variant="text"
            color="neutral"
            prependIcon={<KitIcon name="prev" className="rtl:-scale-x-100" />}
            onClick={() => model.back(column)}
          >
            {messages.back}
          </Button>
          {/* O nome do nível: a opção de onde esta coluna saiu. */}
          <span className="min-w-0 flex-1 pe-2 text-end text-meta text-pretty wrap-anywhere text-muted-foreground">
            {optionText(column.parent, where)}
          </span>
        </div>
      )}
      <div
        ref={model.tree}
        role="tree"
        aria-labelledby={labelledBy}
        data-slot="cascade-field-tree"
        onKeyDown={onKeyDown}
        className="flex min-h-0 max-w-full overflow-x-auto"
      >
        {(single ? [column] : columns).map((item) => (
          <CascadeColumnBox
            // Pela posição: a coluna que troca de conteúdo não remonta (não
            // pisca de novo); a que aparece entra com o fade.
            key={item.level}
            id={columnId(id, item.level)}
            label={item.parent ? optionText(item.parent, where) : undefined}
            level={item.level}
            // Na abertura, as colunas do caminho escolhido já vêm com o painel.
            enters={model.moved}
            className={cn(single ? "w-full" : "max-w-64 min-w-44", classNames?.column)}
          >
            {item.options.map((option, position) => {
              const key = optionKey(option.value);
              const path = model.pathKey(item, option);
              const open =
                !single &&
                columns[item.level + 1] !== undefined &&
                model.expanded[item.level] === key;
              const inChosen =
                chosenKeys[item.level] === key &&
                item.path.every((part, at) => chosenKeys[at] === part);
              const current = sameActive(active, item.level, key);
              return (
                <CascadeItem
                  key={key}
                  option={option}
                  level={item.level}
                  position={position}
                  setSize={item.options.length}
                  current={current}
                  selected={inChosen}
                  selectedLeaf={inChosen && item.level === chosenKeys.length - 1}
                  expandable={canExpand(option, path, loader)}
                  expanded={open}
                  status={loader.status.get(path)}
                  focusRef={current ? focusRef : undefined}
                  className={classNames?.option}
                  onActivate={() => {
                    // O foco vai à opção clicada (a coluna de outra opção sai de
                    // cena já, mesmo com os filhos desta ainda por chegar).
                    model.focusOption(item, option);
                    model.activate(item, option, "pointer");
                  }}
                />
              );
            })}
          </CascadeColumnBox>
        ))}
      </div>
    </>
  );
}
