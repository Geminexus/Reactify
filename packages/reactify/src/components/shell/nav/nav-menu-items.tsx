import {
  useId,
  type ComponentPropsWithRef,
  type PointerEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";

import { useMediaQuery } from "../../../hooks/use-media-query";
import { ReasonTooltip } from "../../actions/button/button-parts";

import {
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "../../../primitives/dropdown-menu";
import { resolvePartClass } from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { NavItemLabel } from "./nav-badge";
import { badgeText, shownCount, type NavCounts } from "./nav-count";
import {
  disabledReason,
  groupContains,
  type NavAction,
  type NavChildGroup,
  type NavChildItem,
  type NavChildLink,
  type NavItem,
  type NavItemPropsFn,
} from "./nav";
import type { NavListProps } from "./nav-list";
import { renderNavLink, withItemProps } from "./render-nav-link";
import { isNavAction } from "./nav";

/*
 * Os itens de menu da navegação (o flyout da `NavList` e, depois, o menu da
 * `BottomNav`): link, ação, subgrupo e o item desabilitado com o motivo.
 * Interno: não sai pela raiz do pacote.
 */

// O rótulo quebra em linhas (`whitespace-normal`: o painel do rail herda
// `nowrap`). No rail, que anima a largura, a quebra faria a lista pular durante
// a animação: ali o rótulo fica numa linha, com reticência, e o nome inteiro
// segue no nome acessível do item.
export const labelClass =
  "min-w-0 flex-1 whitespace-normal break-words group-data-[mode=rail]/drawer:truncate";

export const flyoutItemClass = "min-h-(--density-item-height) text-ui";

// O item ativo dentro do flyout (link ou subgrupo do caminho): peso e um
// fundo de destaque mais leve que o do foco do menu (`bg-accent`), para o
// item focado seguir distinto do atual.
export const activeFlyoutClass = "bg-accent/60 font-semibold text-accent-foreground";

/** A peça que desenha o item: nomeia o aviso de `textValue` e decide o marcador interno. */
export type NavWhere = "NavList" | "BottomNav" | "AppBar";

/** O texto do rótulo de um item (`textOf`), com o aviso de `textValue` ausente na peça `where`. */
export function itemText(
  item: { label: ReactNode; textValue?: string },
  where: NavWhere,
): string | undefined {
  return textOf(item.label, item.textValue, where);
}

/**
 * O motivo do desabilitado como descrição acessível: o `id` para o
 * `aria-describedby` e o texto oculto (`hidden`: descreve o item, mas não
 * entra no nome dele) que o `id` aponta.
 */
export function useReasonDescription(reason: string | undefined) {
  const id = useId();
  return {
    describedBy: reason ? id : undefined,
    text: reason ? (
      <span id={id} hidden>
        {reason}
      </span>
    ) : null,
  };
}

/**
 * A ação como `button`. Desabilitada, segue focável (a dica abre no foco),
 * descrita pelo motivo, e não chama o `onSelect`. Componente (e não elemento
 * solto) para ter o `useId` do motivo e receber do Tooltip a ref e os
 * ouvintes. O kit chama o `onSelect` primeiro; o `onClick` do `itemProps` vem
 * depois. O `slot` é o `data-slot` interno (que a Drawer temporária lê para
 * fechar no clique), só no habilitado.
 */
export function ActionButton({
  action,
  reason,
  body,
  slot,
  onClick,
  ...rest
}: ComponentPropsWithRef<"button"> & {
  action: NavAction;
  reason: string | undefined;
  body: ReactNode;
  slot?: string;
}) {
  const description = useReasonDescription(reason);
  const disabled = Boolean(action.disabled);
  return (
    <button
      type="button"
      {...rest}
      {...(slot !== undefined ? { "data-slot": disabled ? undefined : slot } : {})}
      aria-disabled={disabled || undefined}
      aria-describedby={disabled ? description.describedBy : undefined}
      onClick={(event) => {
        if (!disabled) action.onSelect();
        onClick?.(event);
      }}
    >
      {body}
      {disabled && description.text}
    </button>
  );
}

/** As marcas de estado do item (`navListStates`), presentes só quando verdadeiras. */
export function stateMarks({ active, disabled }: { active: boolean; disabled: boolean }) {
  return {
    ...(active ? { "data-active": "" } : {}),
    ...(disabled ? { "data-disabled": "" } : {}),
  };
}

/** O `data-testid` da config, só quando definido (não apaga o do `itemProps`). */
export function testId(item: { "data-testid"?: string }) {
  return item["data-testid"] ? { "data-testid": item["data-testid"] } : {};
}

// Consulta de capacidade (mouse ou caneta), não de largura: decide se a dica
// do rail tem como abrir. No servidor vale `true` (o HTML do desktop).
const finePointerQuery = "(hover: hover) and (pointer: fine)";

type ItemTipChild = { onPointerUp?: PointerEventHandler<HTMLElement> };

/**
 * A dica do item. Com motivo (desabilitado), o `ReasonTooltip` do kit: abre
 * no mouse, no foco e no toque. Sem motivo, só o rail recolhido tem dica (o
 * texto do rótulo); ela fica na árvore para não recriar o elemento ao expandir.
 * Sem ponteiro fino (toque), a dica sem motivo nunca abre: o item sai sem o
 * `Tooltip`, que custava a cada render da lista. O motivo abre no toque e fica.
 */
export function ItemTip({
  reason,
  railText,
  collapsed = false,
  side = "right",
  children,
}: {
  reason: string | undefined;
  railText?: string;
  collapsed?: boolean;
  /** Lado da dica (rail e motivo). Padrão: `right`; a BottomNav usa `top` e a AppBar, `bottom`. */
  side?: "top" | "right" | "bottom";
  children: ReactElement;
}) {
  const finePointer = useMediaQuery(finePointerQuery, true);
  if (reason === undefined && !finePointer) return children;
  // Um invólucro só: a dica liga e desliga sem recriar o elemento (o foco fica).
  // No rail o rótulo não aparece: a dica o traz junto do motivo.
  const text =
    reason !== undefined ? (collapsed && railText ? `${railText}: ${reason}` : reason) : railText;
  return (
    <ReasonTooltip
      reason={text ?? ""}
      side={side}
      disabled={text === undefined || (reason === undefined && !collapsed)}
      touch={reason !== undefined}
    >
      {children as ReactElement<ItemTipChild>}
    </ReasonTooltip>
  );
}

/** O que os itens de menu leem da lista. */
export interface MenuItemProps {
  activeId: string | undefined;
  classNames: NavListProps["classNames"];
  itemProps: NavItemPropsFn | undefined;
  /** A peça dona do menu. Padrão: `NavList`. */
  where?: NavWhere;
}

export function ChildContent({
  child,
  countClassName,
}: {
  child: NavChildLink | NavAction | NavChildGroup;
  /** Classes do total (`count`), da parte `count` do `classNames`. */
  countClassName?: string;
}) {
  return (
    <>
      <NavItemLabel
        label={child.label}
        badge={child.badge}
        count={child.count}
        className={labelClass}
      />
      <ItemCount item={child} className={countClassName} />
    </>
  );
}

/**
 * A contagem visível do item na lista: a pendência (`badge`) em pílula ou,
 * sem ela, o total (`count`) discreto, sem fundo e na cor do item. Fica fora
 * da árvore acessível: a contagem já está no nome do item (`NavItemLabel`).
 */
export function ItemCount({ item, className }: { item: NavCounts; className?: string }) {
  const shown = shownCount(item);
  if (shown === undefined) return null;
  return shown.kind === "badge" ? (
    <Count value={shown.value} hidden />
  ) : (
    <TotalCount value={shown.value} className={className} />
  );
}

// `hidden`: a contagem já está no nome acessível do item (`NavItemLabel`).
export function Count({ value, hidden = false }: { value: number; hidden?: boolean }) {
  const { formatCount } = useFormat();
  return (
    <span aria-hidden={hidden || undefined} className="rounded-full bg-muted px-1.5 text-count">
      {badgeText(value, formatCount)}
    </span>
  );
}

// O total informativo: só o número, sem teto, herdando a cor do item.
function TotalCount({ value, className }: { value: number; className?: string }) {
  const { formatCount } = useFormat();
  return (
    <span aria-hidden className={cn("text-count", className)}>
      {formatCount(value)}
    </span>
  );
}

// Um link do flyout: item de menu que navega, ou o desabilitado com o motivo.
export function FlyoutLink({
  child,
  level,
  activeId,
  classNames,
  itemProps,
  where = "NavList",
}: MenuItemProps & { child: NavChildLink; level: 2 | 3 }) {
  const { linkRenderer: renderLink } = useKit();
  const content = (
    <ChildContent
      child={child}
      countClassName={resolvePartClass(classNames?.count, {
        active: child.id === activeId && !child.disabled,
        disabled: Boolean(child.disabled),
      })}
    />
  );
  if (child.disabled) {
    return (
      <DisabledFlyoutItem
        item={child}
        level={level}
        content={content}
        itemProps={itemProps}
        className={cn(
          flyoutItemClass,
          resolvePartClass(classNames?.item, { active: false, disabled: true }),
        )}
      />
    );
  }
  const current = child.id === activeId;
  return (
    <DropdownMenuLinkItem
      // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props
      // do elemento devolvido vencem as do item.
      render={renderNavLink(
        renderLink,
        child,
        content,
        withItemProps(
          current ? { "aria-current": "page" as const, "data-active": "" } : {},
          itemProps,
          child,
          { active: current, disabled: false, level },
        ),
      )}
      closeOnClick
      {...testId(child)}
      className={cn(
        flyoutItemClass,
        current && activeFlyoutClass,
        resolvePartClass(classNames?.item, { active: current, disabled: false }),
      )}
    >
      {content}
    </DropdownMenuLinkItem>
  );
}

// A ação no flyout: item de menu que chama o `onSelect` e fecha o menu. O
// marcador interno (só na NavList) é o que a Drawer temporária lê para fechar também.
export function FlyoutAction({
  action,
  level,
  classNames,
  itemProps,
  where = "NavList",
}: Omit<MenuItemProps, "activeId"> & { action: NavAction; level: 2 | 3 }) {
  const content = (
    <ChildContent
      child={action}
      countClassName={resolvePartClass(classNames?.count, {
        active: false,
        disabled: Boolean(action.disabled),
      })}
    />
  );
  if (action.disabled) {
    return (
      <DisabledFlyoutItem
        item={action}
        level={level}
        content={content}
        itemProps={itemProps}
        className={cn(
          flyoutItemClass,
          resolvePartClass(classNames?.item, { active: false, disabled: true }),
        )}
      />
    );
  }
  const state = { active: false, disabled: false, level };
  const props = withItemProps(
    {
      onClick: () => action.onSelect(),
      // O marcador é da NavList/Drawer; o menu da BottomNav não o leva.
      ...(where === "NavList" ? { "data-slot": "nav-list-action" } : {}),
    },
    itemProps,
    action,
    state,
  );
  return (
    <DropdownMenuItem
      {...props}
      {...testId(action)}
      className={cn(
        flyoutItemClass,
        resolvePartClass(classNames?.item, { active: false, disabled: false }),
        props.className as string | undefined,
      )}
    >
      {content}
    </DropdownMenuItem>
  );
}

/** Um filho do flyout: link, ação ou (no 2º nível) o subgrupo. */
export function FlyoutChild({
  child,
  level,
  ...rest
}: MenuItemProps & { child: NavChildItem; level: 2 | 3 }) {
  if (isNavAction(child)) return <FlyoutAction action={child} level={level} {...rest} />;
  if ("children" in child) return <FlyoutSubgroup group={child} {...rest} />;
  return <FlyoutLink child={child} level={level} {...rest} />;
}

// O terceiro nível no flyout: um submenu ao lado. Abre no hover, no clique,
// no Enter e na seta para a direita; a seta para a esquerda e o Esc voltam um
// nível só (`closeParentOnEsc`), com o foco no item do grupo.
export function FlyoutSubgroup({
  group,
  activeId,
  classNames,
  itemProps,
  where = "NavList",
}: MenuItemProps & { group: NavChildGroup }) {
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const state = { active, disabled };
  const content = (
    <ChildContent child={group} countClassName={resolvePartClass(classNames?.count, state)} />
  );
  if (disabled) {
    return (
      <DisabledFlyoutItem
        item={group}
        level={2}
        content={content}
        itemProps={itemProps}
        className={cn(flyoutItemClass, resolvePartClass(classNames?.item, state))}
      />
    );
  }
  const props = withItemProps(
    { "data-nav-id": group.id, ...(active ? { "data-active": "" } : {}) },
    itemProps,
    group,
    { ...state, level: 2 },
  );
  return (
    <DropdownMenuSub closeParentOnEsc={false}>
      <DropdownMenuSubTrigger
        {...props}
        {...testId(group)}
        className={cn(
          flyoutItemClass,
          active && activeFlyoutClass,
          resolvePartClass(classNames?.item, state),
          props.className as string | undefined,
        )}
      >
        {content}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className={cn("w-auto max-w-80 min-w-48", resolvePartClass(classNames?.submenu, state))}
      >
        {group.children.map((child) => (
          <FlyoutChild
            key={child.id}
            child={child}
            level={3}
            activeId={activeId}
            classNames={classNames}
            itemProps={itemProps}
            where={where}
          />
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

// O item desabilitado do flyout: item de menu desabilitado, com o motivo (se
// houver) como descrição acessível. O `data-disabled` vem do Base UI.
export function DisabledFlyoutItem({
  item,
  level,
  content,
  className,
  itemProps,
}: {
  item: NavChildLink | NavAction | NavChildGroup | NavItem;
  level: 1 | 2 | 3;
  content: ReactNode;
  className: string;
  itemProps: NavItemPropsFn | undefined;
}) {
  const reason = disabledReason(item.disabled);
  const description = useReasonDescription(reason);
  const props = withItemProps({ "aria-describedby": description.describedBy }, itemProps, item, {
    active: false,
    disabled: true,
    level,
  });
  return (
    <DropdownMenuItem
      {...props}
      disabled
      {...testId(item)}
      className={cn(className, props.className as string | undefined)}
    >
      {content}
      {description.text}
    </DropdownMenuItem>
  );
}
