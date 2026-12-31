import { useId, type ReactNode } from "react";

import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "../../../primitives/navigation-menu";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { NavItemLabel } from "./nav-badge";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavChildGroup,
  type NavAction,
  type NavChildGroup,
  type NavChildLink,
  type NavFeatured,
  type NavGroup,
  type NavItemPropsFn,
} from "./nav";
import {
  ActionButton,
  ItemCount,
  ItemTip,
  stateMarks,
  testId,
  useReasonDescription,
} from "./nav-menu-items";
import { renderNavLink, withItemProps } from "./render-nav-link";

/*
 * O grupo de primeiro nível que abre os filhos num painel largo (o menu de
 * site), na navegação em linha da `AppBar`. É o padrão de navegação com botão
 * que expande: o gatilho é um `button` com `aria-expanded` e o painel traz
 * links comuns, sem `role="menu"`. Um painel só serve a todos os grupos da
 * barra (o `NavigationMenu` em volta da fila): trocar de grupo move e
 * redimensiona o painel aberto. Interno: sai pelo `layout: "panel"` do grupo.
 */

/** As classes que a peça dona do painel repassa (as partes `navPanel*` da `AppBar`). */
export interface NavPanelClassNames {
  /** A área do conteúdo do painel. */
  panel?: string | undefined;
  /** Cada link ou ação do painel. */
  item?: string | undefined;
  /** O cartão de destaque. */
  featured?: string | undefined;
}

export interface NavPanelEntryProps {
  group: NavGroup;
  activeId: string | undefined;
  itemProps: NavItemPropsFn | undefined;
  /** As classes do gatilho, pelo estado do grupo. */
  triggerClassName: (state: { active: boolean; disabled: boolean }) => string;
  /** O corpo do gatilho: ícone, rótulo, contagem e a seta. */
  body: ReactNode;
  /** O `data-slot` do gatilho (`app-bar-nav-item`). */
  slot: string;
  classNames: NavPanelClassNames;
  /** Fecha o painel (a ação do painel o chama depois do `onSelect`). */
  onClose: () => void;
}

/**
 * O grupo como gatilho do painel. Abre no ponteiro (com a espera curta da
 * raiz), no clique, no Enter, no Espaço e na seta para baixo; Esc fecha e
 * devolve o foco ao gatilho; seguir um link fecha. Desabilitado, não abre e
 * segue focável, descrito pelo motivo.
 */
export function NavPanelEntry({
  group,
  activeId,
  itemProps,
  triggerClassName,
  body,
  slot,
  classNames,
  onClose,
}: NavPanelEntryProps) {
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const description = useReasonDescription(reason);
  const state = { active, disabled };
  const props = withItemProps(
    {
      "data-slot": slot,
      "data-nav-id": group.id,
      ...stateMarks(state),
      ...testId(group),
      className: triggerClassName(state),
    },
    itemProps,
    group,
    { ...state, level: 1 },
  );
  if (disabled) {
    return (
      <ItemTip reason={reason} side="bottom">
        <button
          type="button"
          {...props}
          aria-disabled="true"
          aria-describedby={reason ? description.describedBy : undefined}
        >
          {body}
          {description.text}
        </button>
      </ItemTip>
    );
  }
  return (
    // `contents`: o item não ganha caixa própria dentro do `li` da fila.
    <NavigationMenuItem value={group.id} render={<div />} className="contents">
      <NavigationMenuTrigger indicator={false} {...props}>
        {body}
      </NavigationMenuTrigger>
      <NavigationMenuContent
        data-slot="nav-panel"
        className={cn("max-h-(--available-height) overflow-y-auto p-3", classNames.panel)}
      >
        <NavPanelBody
          group={group}
          activeId={activeId}
          itemProps={itemProps}
          classNames={classNames}
          onClose={onClose}
        />
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}

type PanelChild = NavChildLink | NavAction;

interface BodyProps {
  activeId: string | undefined;
  itemProps: NavItemPropsFn | undefined;
  classNames: NavPanelClassNames;
  onClose: () => void;
}

// Largura de um link do painel: cabe rótulo e uma descrição de duas linhas.
const columnClass = "w-64 max-w-full";

/**
 * O conteúdo do painel: os links soltos do grupo num bloco (em duas colunas
 * quando passam de quatro), cada grupo de dentro numa coluna com título, e o
 * destaque no fim. Sem largura para tudo lado a lado, os blocos quebram.
 */
function NavPanelBody({ group, ...rest }: BodyProps & { group: NavGroup }) {
  const loose = group.children.filter((child): child is PanelChild => !isNavChildGroup(child));
  const columns = group.children.filter(isNavChildGroup);
  return (
    <div className="flex max-w-full flex-wrap items-stretch gap-x-2 gap-y-4">
      {loose.length > 0 && (
        <ul
          className={cn(
            "m-0 grid list-none content-start gap-1 p-0",
            loose.length > 4 && "sm:grid-cols-2",
          )}
        >
          {loose.map((child) => (
            <li key={child.id} className={columnClass}>
              <PanelItem child={child} level={2} {...rest} />
            </li>
          ))}
        </ul>
      )}
      {columns.map((column) => (
        <PanelColumn key={column.id} column={column} {...rest} />
      ))}
      {group.featured !== undefined && (
        <PanelFeatured featured={group.featured} className={rest.classNames.featured} />
      )}
    </div>
  );
}

// O grupo de dentro: uma coluna com o rótulo como título da lista.
function PanelColumn({ column, ...rest }: BodyProps & { column: NavChildGroup }) {
  const headingId = useId();
  return (
    <div className={cn("flex flex-col gap-1", columnClass)}>
      <p id={headingId} className="m-0 px-2 py-1 text-label text-muted-foreground">
        {column.label}
      </p>
      <ul aria-labelledby={headingId} className="m-0 grid list-none gap-1 p-0">
        {column.children.map((child) => (
          <li key={child.id}>
            <PanelItem child={child} level={3} {...rest} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const panelItemClass = cn(
  // O peso é do rótulo (o ativo em negrito), não do apoio.
  "flex w-full items-start gap-3 rounded-md p-2 text-start text-ui font-normal text-foreground data-active:font-normal",
  "transition-colors duration-(--duration-fast) ease-enter outline-none",
  "hover:bg-muted focus-visible:focus-outline-inset",
);
const panelItemActiveClass = "bg-accent/60 hover:bg-accent/60";
const panelItemDisabledClass = "cursor-not-allowed opacity-50 hover:bg-transparent";

// Ícone numa casa própria, rótulo (com a contagem no nome acessível) e a
// linha de apoio. O rótulo e o apoio quebram: nada é cortado.
function PanelItemBody({ child, active }: { child: PanelChild; active: boolean }) {
  const description = isNavAction(child) ? undefined : child.description;
  return (
    <>
      {child.icon != null && (
        <IconSlot className="mt-0.5 size-8 shrink-0 rounded-sm bg-muted text-muted-foreground [&_svg:not([class*='size-'])]:size-4">
          {child.icon}
        </IconSlot>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <NavItemLabel
            label={child.label}
            badge={child.badge}
            count={child.count}
            className={cn("min-w-0 wrap-break-word", active ? "font-semibold" : "font-medium")}
          />
          <ItemCount item={child} className="text-muted-foreground" />
        </span>
        {description != null && (
          <span className="text-meta text-pretty text-muted-foreground">{description}</span>
        )}
      </span>
    </>
  );
}

// Um link ou uma ação do painel. O link segue pelo `linkRenderer` e fecha o
// painel; a ação chama o `onSelect` e fecha. Desabilitado, segue focável e
// descrito pelo motivo, sem agir.
function PanelItem({
  child,
  level,
  activeId,
  itemProps,
  classNames,
  onClose,
}: BodyProps & { child: PanelChild; level: 2 | 3 }) {
  const { linkRenderer: renderLink } = useKit();
  const disabled = Boolean(child.disabled);
  const reason = disabledReason(child.disabled);
  const active = !isNavAction(child) && child.id === activeId && !disabled;
  const state = { active, disabled };
  const content = <PanelItemBody child={child} active={active} />;
  const className = cn(
    panelItemClass,
    active && panelItemActiveClass,
    disabled && panelItemDisabledClass,
    classNames.item,
  );
  const props = withItemProps(
    { "data-slot": "nav-panel-item", ...stateMarks(state), ...testId(child) },
    itemProps,
    child,
    { ...state, level },
  );
  if (isNavAction(child)) {
    return (
      <ItemTip reason={reason} side="bottom">
        <ActionButton
          {...props}
          className={cn(className, props.className)}
          action={{ ...child, onSelect: () => (child.onSelect(), onClose()) }}
          reason={reason}
          body={content}
        />
      </ItemTip>
    );
  }
  if (disabled) {
    return (
      <ItemTip reason={reason} side="bottom">
        {renderNavLink(renderLink, child, content, {
          ...props,
          className: cn(className, props.className),
        })}
      </ItemTip>
    );
  }
  return (
    <NavigationMenuLink
      active={active}
      closeOnClick
      // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props
      // do elemento devolvido vencem as do item.
      render={renderNavLink(renderLink, child, content, props)}
      className={cn(className, props.className)}
    >
      {content}
    </NavigationMenuLink>
  );
}

// O destaque: um link em cartão, no fim do painel. A mídia é decorativa (o
// nome do link é o título, descrito pelo apoio).
function PanelFeatured({
  featured,
  className,
}: {
  featured: NavFeatured;
  className: string | undefined;
}) {
  const { linkRenderer: renderLink } = useKit();
  const content = (
    <>
      {featured.media != null && (
        <span
          aria-hidden
          // A mídia enche a altura que sobra no cartão esticado pelas colunas.
          className="block min-h-0 flex-1 overflow-hidden rounded-sm [&>img]:block [&>img]:size-full [&>img]:object-cover"
        >
          {featured.media}
        </span>
      )}
      <span className="text-ui font-semibold text-foreground">{featured.title}</span>
      {featured.description != null && (
        <span className="text-meta text-pretty text-muted-foreground">{featured.description}</span>
      )}
    </>
  );
  return (
    <NavigationMenuLink
      closeOnClick
      render={renderLink(featured.href, content, {
        ...(featured.target ? { target: featured.target } : {}),
        ...(featured.target === "_blank" ? { rel: "noopener noreferrer" } : {}),
        ...(featured.onSelect ? { onClick: featured.onSelect } : {}),
      })}
      data-slot="nav-panel-featured"
      className={cn(
        // Com mídia, o cartão estica na altura das colunas e ela enche a sobra;
        // sem mídia, ele tem a altura do texto, no topo (nada de bloco vazio).
        "flex flex-col items-stretch gap-2 rounded-md bg-muted p-3 text-start",
        featured.media == null && "self-start",
        "transition-colors duration-(--duration-fast) ease-enter outline-none",
        "hover:bg-accent focus-visible:focus-outline-inset",
        columnClass,
        className,
      )}
    >
      {content}
    </NavigationMenuLink>
  );
}
